import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  activatePaidSubscription,
  claimPaidSubscriptionForUser,
  getMidtransTransactionStatus,
  isMidtransPaymentSettled,
} from "@/lib/midtrans";

const verifySchema = z.object({
  orderId: z.string().trim().min(5).max(100),
  claimToken: z.string().trim().min(16).max(128).optional().nullable(),
});

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Endpoint verifikasi server-to-server status order Midtrans
 * setelah modal Snap selesai/ditutup (pelengkap webhook agar UX instan).
 * Mendukung user login maupun Guest Checkout (diverifikasi via orderId + claimToken).
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "orderId tidak valid" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: subscription } = await admin
      .from("subscriptions")
      .select("id, user_id, order_id, status, claim_token, claimed_at, payment_method")
      .eq("order_id", parsed.data.orderId)
      .maybeSingle();

    if (!subscription) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan." },
        { status: 404 }
      );
    }

    const tokenMatches = Boolean(
      subscription.claim_token &&
        parsed.data.claimToken &&
        timingSafeMatch(subscription.claim_token, parsed.data.claimToken)
    );
    const userOwnsOrder = Boolean(user && subscription.user_id === user.id);

    // Validasi kepemilikan transaksi: cocokkan sesi user ATAU claimToken guest
    if (!userOwnsOrder && !tokenMatches) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan atau token verifikasi tidak valid." },
        { status: subscription.user_id && !subscription.claim_token ? 404 : 403 }
      );
    }

    const buildPaidResponse = async () => {
      // Jika transaksi guest (punya claim_token) dan user belum login di browser ini,
      // arahkan ke /claim-account untuk 1 langkah "Buat Password"
      if (!user && subscription.claim_token && !subscription.claimed_at) {
        return NextResponse.json({
          status: "PAID",
          requiresAccountSetup: true,
          claimToken: subscription.claim_token,
          redirectTo: `/claim-account?token=${encodeURIComponent(subscription.claim_token)}`,
        });
      }

      if (!subscription.user_id && user && subscription.claim_token) {
        await claimPaidSubscriptionForUser({
          userId: user.id,
          claimToken: subscription.claim_token,
        });
      }

      return NextResponse.json({
        status: "PAID",
        redirectTo: "/onboarding",
      });
    };

    if (subscription.status === "PAID") {
      return await buildPaidResponse();
    }

    // Verifikasi status langsung ke Midtrans Core API
    const midtransStatus = await getMidtransTransactionStatus(subscription.order_id);

    if (
      isMidtransPaymentSettled(
        midtransStatus.transaction_status,
        midtransStatus.fraud_status
      )
    ) {
      await activatePaidSubscription({
        orderId: subscription.order_id,
        paymentMethod: midtransStatus.payment_type ?? null,
      });

      return await buildPaidResponse();
    }

    if (midtransStatus.transaction_status === "expire") {
      await admin
        .from("subscriptions")
        .update({ status: "EXPIRED" })
        .eq("id", subscription.id);
      return NextResponse.json({ status: "EXPIRED" });
    }

    if (
      ["deny", "cancel", "failure"].includes(midtransStatus.transaction_status)
    ) {
      await admin
        .from("subscriptions")
        .update({ status: "FAILED" })
        .eq("id", subscription.id);
      return NextResponse.json({ status: "FAILED" });
    }

    return NextResponse.json({
      status: "PENDING",
      midtransStatus: midtransStatus.transaction_status,
    });
  } catch (err) {
    console.error("[API /api/checkout/verify] Error:", err);
    return NextResponse.json(
      { error: "Gagal memverifikasi status pembayaran." },
      { status: 500 }
    );
  }
}
