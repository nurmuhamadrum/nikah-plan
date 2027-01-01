import crypto from "crypto";
import type { PlanType } from "@/types/database";

const DEFAULT_FINTAR_BASE_URL = "https://api.fintar.id";
const WEBHOOK_TOLERANCE_SECONDS = 300; // 5 menit (anti replay attack)

export function getFintarBaseUrl(): string {
  return (process.env.FINTAR_API_BASE_URL || DEFAULT_FINTAR_BASE_URL).replace(
    /\/+$/,
    ""
  );
}

function getFintarAuthHeader(): string {
  const apiKey = process.env.FINTAR_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("FINTAR_API_KEY is not configured.");
  }
  return `Bearer ${apiKey}`;
}

export interface CreateFintarTransactionParams {
  orderId: string;
  amount: number;
  planName: string;
  planId: PlanType;
  customer: {
    name: string;
    email: string;
    phone?: string;
  };
  returnUrl: string;
}

export interface FintarTransactionResponse {
  id: string;
  status: string;
  amount?: number;
  currency?: string;
  external_id?: string;
  merchant_ref?: string;
  checkout_url?: string;
  payment_method?: string | null;
  expires_at?: string | null;
}

/**
 * Membuat transaksi Fintar Hosted Checkout (`POST /v1/transactions`).
 * Tidak membatasi `payment_methods` agar seluruh channel aktif di Dashboard Fintar
 * (QRIS + Virtual Account) tampil otomatis pada halaman pembayaran Fintar.
 */
export async function createFintarTransaction(
  params: CreateFintarTransactionParams
): Promise<{
  id: string;
  checkout_url: string;
  status: string;
  expires_at: string | null;
}> {
  const roundedAmount = Math.round(params.amount);
  const itemName = `NikahPlan - ${params.planName}`.slice(0, 120);

  const payload = {
    amount: roundedAmount,
    external_id: params.orderId,
    merchant_ref: params.orderId,
    description: itemName,
    return_url: params.returnUrl,
    order_items: [
      {
        name: itemName,
        price: roundedAmount,
        quantity: 1,
      },
    ],
    customer: {
      name: params.customer.name.slice(0, 80),
      email: params.customer.email,
      ...(params.customer.phone
        ? { phone: params.customer.phone.slice(0, 20) }
        : {}),
    },
  };

  const response = await fetch(`${getFintarBaseUrl()}/v1/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: getFintarAuthHeader(),
      "Idempotency-Key": params.orderId,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Fintar API error (${response.status}): ${errorBody}`);
  }

  const raw = (await response.json()) as
    | FintarTransactionResponse
    | { data?: FintarTransactionResponse };
  const data =
    raw && "id" in raw && raw.id
      ? raw
      : (raw as { data?: FintarTransactionResponse }).data;

  if (!data?.id || !data.checkout_url) {
    throw new Error("Fintar API did not return transaction id / checkout_url.");
  }

  return {
    id: data.id,
    checkout_url: data.checkout_url,
    status: data.status || "pending",
    expires_at: data.expires_at ?? null,
  };
}

/**
 * Verifikasi status transaksi server-to-server (`GET /v1/transactions/:id`).
 */
export async function getFintarTransactionStatus(
  transactionId: string
): Promise<FintarTransactionResponse> {
  const response = await fetch(
    `${getFintarBaseUrl()}/v1/transactions/${encodeURIComponent(transactionId)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: getFintarAuthHeader(),
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Fintar Status API error (${response.status}): ${errorBody}`);
  }

  const raw = (await response.json()) as
    | FintarTransactionResponse
    | { data?: FintarTransactionResponse };
  const data =
    raw && "status" in raw && raw.status
      ? raw
      : (raw as { data?: FintarTransactionResponse }).data;

  if (!data) {
    throw new Error("Fintar Status API returned an empty response.");
  }

  return data;
}

/**
 * Verifikasi header `Fintar-Signature-V1`:
 * Format: `t=<unix_timestamp>,v1=<hex_hmac_sha256>` (mendukung multi-`v1` saat rotasi secret)
 * Signed payload: `${t}.${rawBody}` dengan kunci `FINTAR_WEBHOOK_SECRET` (`whsec_...`).
 */
export function verifyFintarWebhookSignature(params: {
  rawBody: string;
  signatureHeader: string | null | undefined;
  webhookSecret?: string;
  nowSeconds?: number;
}): boolean {
  const secret = (params.webhookSecret ?? process.env.FINTAR_WEBHOOK_SECRET)?.trim();
  const header = params.signatureHeader?.trim();
  if (!secret || !header) {
    return false;
  }

  let timestamp: number | null = null;
  const signatures: string[] = [];

  for (const part of header.split(",")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key === "t") {
      const parsed = Number.parseInt(val, 10);
      if (Number.isFinite(parsed)) timestamp = parsed;
    } else if (key === "v1" && val) {
      signatures.push(val);
    }
  }

  if (!timestamp || signatures.length === 0) {
    return false;
  }

  const nowSec = params.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > WEBHOOK_TOLERANCE_SECONDS) {
    return false;
  }

  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${params.rawBody}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "utf8");

  return signatures.some((sig) => {
    const receivedBuf = Buffer.from(sig.toLowerCase(), "utf8");
    if (receivedBuf.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(receivedBuf, expectedBuf);
  });
}

export function isFintarPaymentPaid(status: string | null | undefined): boolean {
  const normalized = (status || "").trim().toLowerCase();
  return normalized === "succeeded" || normalized === "paid" || normalized === "settled";
}

export function isFintarPaymentExpired(status: string | null | undefined): boolean {
  const normalized = (status || "").trim().toLowerCase();
  return normalized === "expired" || normalized === "expire";
}

export function isFintarPaymentFailed(status: string | null | undefined): boolean {
  const normalized = (status || "").trim().toLowerCase();
  return (
    normalized === "failed" ||
    normalized === "cancelled" ||
    normalized === "canceled" ||
    normalized === "rejected"
  );
}
