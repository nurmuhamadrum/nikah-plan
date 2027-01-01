import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  calculateUpgradePrice,
  getDynamicPricingPlans,
  validateDynamicPromoCode,
} from "@/lib/dynamic-config";
import { createFintarTransaction } from "@/lib/fintar";
import { recordPendingReferral, validateReferralCode } from "@/lib/referral";
import { getAppUrl } from "@/lib/utils";

const checkoutSchema = z.object({
  plan: z.enum(["WEDDING_ONLY", "COMPLETE_PASS"]),
  promoCode: z.string().trim().max(32).optional().nullable(),
  isUpgrade: z.boolean().optional(),
  guestName: z.string().trim().min(2).max(80).optional(),
  guestEmail: z.string().trim().email().max(120).optional(),
  guestWhatsapp: z.string().trim().min(9).max(24).optional(),
});

function normalizeIndonesianWhatsapp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data checkout tidak valid. Pastikan nama dan email terisi dengan benar." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const plans = await getDynamicPricingPlans();
    const isUpgrade = Boolean(parsed.data.isUpgrade);

    if (!user && isUpgrade) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu untuk melakukan upgrade paket." },
        { status: 401 }
      );
    }

    let profile: {
      id: string;
      full_name: string;
      email: string;
      has_paid: boolean;
      active_workspace_id: string | null;
    } | null = null;

    if (user) {
      const { data } = await admin
        .from("profiles")
        .select("id, full_name, email, has_paid, active_workspace_id")
        .eq("id", user.id)
        .maybeSingle();
      profile = data;
    }

    let guestName: string | null = null;
    let guestEmail: string | null = null;
    let guestWhatsapp: string | null = null;

    if (!user) {
      if (
        !parsed.data.guestName ||
        !parsed.data.guestEmail ||
        !parsed.data.guestWhatsapp
      ) {
        return NextResponse.json(
          {
            error:
              "Mohon isi nama panggilan, alamat email aktif, dan nomor WhatsApp Anda terlebih dahulu.",
          },
          { status: 400 }
        );
      }

      guestName = parsed.data.guestName.trim();
      guestEmail = parsed.data.guestEmail.trim().toLowerCase();
      guestWhatsapp = normalizeIndonesianWhatsapp(parsed.data.guestWhatsapp);

      if (guestWhatsapp.length < 10 || guestWhatsapp.length > 16) {
        return NextResponse.json(
          { error: "Format nomor WhatsApp tidak valid." },
          { status: 400 }
        );
      }

      // Cegah pembayaran ganda jika email sudah memiliki akun aktif (has_paid = true)
      const { data: existingPaidProfile } = await admin
        .from("profiles")
        .select("id, has_paid")
        .ilike("email", guestEmail)
        .maybeSingle();

      if (existingPaidProfile?.has_paid) {
        return NextResponse.json(
          {
            error:
              "Email ini sudah terdaftar dan memiliki paket aktif. Silakan masuk ke akun Anda.",
            alreadyPaid: true,
            existingPaidAccount: true,
          },
          { status: 409 }
        );
      }
    }

    let targetPlan = parsed.data.plan;
    let basePrice = plans[targetPlan].price;
    let planLabel = plans[targetPlan].name;

    if (isUpgrade) {
      if (!profile?.has_paid || !profile.active_workspace_id) {
        return NextResponse.json(
          { error: "Akun belum memiliki paket aktif untuk di-upgrade." },
          { status: 400 }
        );
      }

      const { data: ws } = await admin
        .from("workspaces")
        .select("plan")
        .eq("id", profile.active_workspace_id)
        .maybeSingle();

      if (ws?.plan === "COMPLETE_PASS") {
        return NextResponse.json(
          {
            error: "Workspace Anda sudah menggunakan Complete Couple Pass.",
            alreadyPaid: true,
          },
          { status: 409 }
        );
      }

      targetPlan = "COMPLETE_PASS";
      basePrice = calculateUpgradePrice(plans);
      planLabel = `Upgrade ke ${plans.COMPLETE_PASS.name}`;
    } else if (profile?.has_paid) {
      return NextResponse.json(
        { error: "Akun Anda sudah memiliki akses aktif.", alreadyPaid: true },
        { status: 409 }
      );
    }

    let promoResult: {
      valid: boolean;
      code: string | null;
      discountAmount: number;
      finalAmount: number;
      description?: string;
      reason?: string;
    } = {
      valid: false,
      code: null,
      discountAmount: 0,
      finalAmount: basePrice,
    };
    let appliedReferrerWorkspaceId: string | null = null;

    // Kode promo & referral hanya berlaku untuk pembelian paket baru (bukan upgrade)
    if (!isUpgrade && parsed.data.promoCode) {
      promoResult = await validateDynamicPromoCode(
        parsed.data.promoCode,
        basePrice
      );

      if (
        !promoResult.valid &&
        parsed.data.promoCode.trim().toUpperCase().startsWith("REF-")
      ) {
        const refResult = await validateReferralCode(
          parsed.data.promoCode,
          basePrice,
          user?.id ?? null
        );
        if (refResult.valid && refResult.referrerWorkspaceId) {
          promoResult = refResult;
          appliedReferrerWorkspaceId = refResult.referrerWorkspaceId;
        }
      }
    }
    const finalAmount = promoResult.finalAmount;

    const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const orderId = `${isUpgrade ? "NPUPG" : "NP"}-${Date.now()}-${randomSuffix}`;
    const claimToken = !user ? crypto.randomBytes(32).toString("hex") : null;
    const appUrl = getAppUrl();

    const finishUrl = isUpgrade
      ? `${appUrl}/checkout?upgrade=1&order_id=${encodeURIComponent(orderId)}&status=finish`
      : claimToken
        ? `${appUrl}/checkout?order_id=${encodeURIComponent(orderId)}&claim_token=${encodeURIComponent(claimToken)}&status=finish`
        : `${appUrl}/checkout?order_id=${encodeURIComponent(orderId)}&status=finish`;

    const customerName = user
      ? profile?.full_name || user.email?.split("@")[0] || "Pengguna"
      : guestName || "Pengguna";
    const customerEmail = user
      ? profile?.email || user.email || ""
      : guestEmail || "";

    const fintarTx = await createFintarTransaction({
      orderId,
      amount: finalAmount,
      planName: planLabel,
      planId: targetPlan,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: guestWhatsapp || undefined,
      },
      returnUrl: finishUrl,
    });

    const expiresAt =
      fintarTx.expires_at ??
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const baseInsert = {
      user_id: user ? user.id : null,
      order_id: orderId,
      plan: targetPlan,
      amount: finalAmount,
      promo_code: promoResult.valid ? promoResult.code : null,
      status: "PENDING" as const,
      snap_token: fintarTx.id,
      guest_email: guestEmail,
      guest_name: guestName,
      guest_whatsapp: guestWhatsapp,
      claim_token: claimToken,
      expires_at: expiresAt,
    };

    let { error: insertError } = await admin.from("subscriptions").insert({
      ...baseInsert,
      payment_gateway: "fintar",
      gateway_transaction_id: fintarTx.id,
      checkout_url: fintarTx.checkout_url,
    });

    // Fallback aman bila Migration 014 belum dijalankan di Supabase
    if (
      insertError &&
      (insertError.code === "42703" ||
        insertError.code === "PGRST204" ||
        (insertError.message ?? "").includes("gateway_transaction_id") ||
        (insertError.message ?? "").includes("payment_gateway"))
    ) {
      const retry = await admin.from("subscriptions").insert(baseInsert);
      insertError = retry.error;
    }

    if (insertError) {
      console.error("[API /api/checkout] Insert subscription failed:", insertError);
      return NextResponse.json(
        { error: "Gagal menyimpan data transaksi." },
        { status: 500 }
      );
    }

    if (appliedReferrerWorkspaceId && promoResult.valid && promoResult.code) {
      await recordPendingReferral({
        referrerWorkspaceId: appliedReferrerWorkspaceId,
        referredUserId: user ? user.id : null,
        orderId,
        referralCode: promoResult.code,
        discountAmount: promoResult.discountAmount,
      });
    }

    return NextResponse.json({
      orderId,
      transactionId: fintarTx.id,
      redirectUrl: fintarTx.checkout_url,
      amount: finalAmount,
      discountAmount: promoResult.discountAmount,
      promoApplied: promoResult.valid ? promoResult.code : null,
      claimToken,
    });
  } catch (err) {
    console.error("[API /api/checkout] Error:", err);
    const message =
      err instanceof Error
        ? err.message
        : "Gagal memproses transaksi Fintar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
