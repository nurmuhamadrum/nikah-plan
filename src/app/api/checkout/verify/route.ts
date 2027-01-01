import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getFintarTransactionStatus,
  isFintarPaymentExpired,
  isFintarPaymentFailed,
  isFintarPaymentPaid,
} from "@/lib/fintar";
import {
  activatePaidSubscription,
  claimPaidSubscriptionForUser,
} from "@/lib/subscription-activation";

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
 * Endpoint verifikasi server-to-server status transaksi Fintar
 * setelah user kembali dari Fintar Hosted Checkout (`return_url`).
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
      .select("*")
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

    const gatewayTxId =
      subscription.gateway_transaction_id || subscription.snap_token;
    if (!gatewayTxId) {
      return NextResponse.json({
        status: "PENDING",
        checkoutUrl: subscription.checkout_url ?? null,
      });
    }

    // Verifikasi status langsung ke Fintar API (`GET /v1/transactions/:id`)
    const fintarStatus = await getFintarTransactionStatus(gatewayTxId);

    if (isFintarPaymentPaid(fintarStatus.status)) {
      await activatePaidSubscription({
        orderId: subscription.order_id,
        paymentMethod: fintarStatus.payment_method ?? null,
      });

      return await buildPaidResponse();
    }

    if (isFintarPaymentExpired(fintarStatus.status)) {
      await admin
        .from("subscriptions")
        .update({ status: "EXPIRED" })
        .eq("id", subscription.id);
      return NextResponse.json({ status: "EXPIRED" });
    }

    if (isFintarPaymentFailed(fintarStatus.status)) {
      await admin
        .from("subscriptions")
        .update({ status: "FAILED" })
        .eq("id", subscription.id);
      return NextResponse.json({ status: "FAILED" });
    }

    return NextResponse.json({
      status: "PENDING",
      gatewayStatus: fintarStatus.status,
      checkoutUrl: subscription.checkout_url ?? fintarStatus.checkout_url ?? null,
    });
  } catch (err) {
    console.error("[API /api/checkout/verify] Error:", err);
    return NextResponse.json(
      { error: "Gagal memverifikasi status pembayaran." },
      { status: 500 }
    );
  }
}
