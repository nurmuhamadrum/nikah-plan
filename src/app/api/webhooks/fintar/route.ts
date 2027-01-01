import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  isFintarPaymentExpired,
  isFintarPaymentFailed,
  isFintarPaymentPaid,
  verifyFintarWebhookSignature,
} from "@/lib/fintar";
import { activatePaidSubscription } from "@/lib/subscription-activation";

interface FintarWebhookEvent {
  id?: string;
  type?: string;
  livemode?: boolean;
  data?: {
    id?: string;
    status?: string;
    amount?: number;
    external_id?: string;
    merchant_ref?: string;
    payment_method?: string | null;
  };
}

/**
 * Webhook Endpoint Fintar (`POST /api/webhooks/fintar`)
 * 1. Membaca raw body bytes untuk memverifikasi HMAC-SHA256 `Fintar-Signature-V1`.
 * 2. Memperbarui status transaksi pada tabel `subscriptions`.
 * 3. Jika `payment.paid` -> otomatis membuat/mengaktifkan akun & workspace secara idempoten.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signatureHeader = request.headers.get("fintar-signature-v1");

    if (
      !verifyFintarWebhookSignature({
        rawBody,
        signatureHeader,
      })
    ) {
      console.warn("[Fintar Webhook] Invalid or expired signature header.");
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    let event: FintarWebhookEvent;
    try {
      event = JSON.parse(rawBody) as FintarWebhookEvent;
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const eventType = (event.type || "").trim().toLowerCase();
    const tx = event.data;

    if (!tx) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const admin = createAdminClient();
    let orderId = tx.external_id || tx.merchant_ref || null;

    // Fallback pencarian order_id melalui gateway_transaction_id / snap_token
    if (!orderId && tx.id) {
      const { data: sub } = await admin
        .from("subscriptions")
        .select("order_id")
        .or(`gateway_transaction_id.eq.${tx.id},snap_token.eq.${tx.id}`)
        .maybeSingle();
      orderId = sub?.order_id ?? null;
    }

    if (!orderId) {
      console.warn("[Fintar Webhook] Missing order reference for event:", event.id);
      return NextResponse.json({ received: true, ignored: true });
    }

    // 1. Pembayaran LUNAS
    if (eventType === "payment.paid" || isFintarPaymentPaid(tx.status)) {
      const result = await activatePaidSubscription({
        orderId,
        paymentMethod: tx.payment_method ?? null,
      });

      return NextResponse.json({
        received: true,
        orderId,
        status: "PAID",
        workspaceId: result.workspaceId,
      });
    }

    // 2. Pembayaran KEDALUWARSA
    if (eventType === "payment.expired" || isFintarPaymentExpired(tx.status)) {
      await admin
        .from("subscriptions")
        .update({
          status: "EXPIRED",
          ...(tx.payment_method ? { payment_method: tx.payment_method } : {}),
        })
        .eq("order_id", orderId)
        .neq("status", "PAID");

      return NextResponse.json({ received: true, orderId, status: "EXPIRED" });
    }

    // 3. Pembayaran GAGAL
    if (eventType === "payment.failed" || isFintarPaymentFailed(tx.status)) {
      await admin
        .from("subscriptions")
        .update({
          status: "FAILED",
          ...(tx.payment_method ? { payment_method: tx.payment_method } : {}),
        })
        .eq("order_id", orderId)
        .neq("status", "PAID");

      return NextResponse.json({ received: true, orderId, status: "FAILED" });
    }

    return NextResponse.json({
      received: true,
      orderId,
      eventType: eventType || "unknown",
    });
  } catch (err) {
    console.error("[Fintar Webhook] Error processing notification:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
