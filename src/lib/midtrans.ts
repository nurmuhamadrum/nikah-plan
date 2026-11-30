import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { linkReferralToUser, markReferralCompleted } from "@/lib/referral";
import { sendPostPaymentAccessNotifications } from "@/lib/post-payment-notifications";
import { generateInviteCode } from "@/lib/utils";
import type { PlanType } from "@/types/database";

const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

export const MIDTRANS_SNAP_API_URL = isProduction
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";

export const MIDTRANS_CORE_API_URL = isProduction
  ? "https://api.midtrans.com/v2"
  : "https://api.sandbox.midtrans.com/v2";

export const MIDTRANS_SNAP_JS_URL = isProduction
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

function getMidtransAuthHeader(): string {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY is not configured.");
  }
  const encoded = Buffer.from(`${serverKey}:`).toString("base64");
  return `Basic ${encoded}`;
}

export interface CreateSnapParams {
  orderId: string;
  amount: number;
  planName: string;
  planId: PlanType;
  customer: {
    firstName: string;
    email: string;
    phone?: string;
  };
  finishUrl: string;
}

export async function createMidtransSnapTransaction(params: CreateSnapParams): Promise<{
  token: string;
  redirect_url: string;
}> {
  const payload = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: Math.round(params.amount),
    },
    item_details: [
      {
        id: params.planId,
        price: Math.round(params.amount),
        quantity: 1,
        name: `NikahPlan - ${params.planName}`,
      },
    ],
    customer_details: {
      first_name: params.customer.firstName.slice(0, 50),
      email: params.customer.email,
      ...(params.customer.phone ? { phone: params.customer.phone.slice(0, 20) } : {}),
    },
    callbacks: {
      finish: params.finishUrl,
    },
    expiry: {
      unit: "hour",
      duration: 24,
    },
  };

  const response = await fetch(MIDTRANS_SNAP_API_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: getMidtransAuthHeader(),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Midtrans Snap API error (${response.status}): ${errorBody}`);
  }

  const data = (await response.json()) as { token?: string; redirect_url?: string };
  if (!data.token || !data.redirect_url) {
    throw new Error("Midtrans Snap API did not return token/redirect_url.");
  }

  return { token: data.token, redirect_url: data.redirect_url };
}

export async function getMidtransTransactionStatus(orderId: string): Promise<{
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
  status_code?: string;
  gross_amount?: string;
}> {
  const response = await fetch(
    `${MIDTRANS_CORE_API_URL}/${encodeURIComponent(orderId)}/status`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: getMidtransAuthHeader(),
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Midtrans Status API error (${response.status}): ${errorBody}`);
  }

  return response.json();
}

/**
 * Verifikasi signature_key Midtrans:
 * SHA512(order_id + status_code + gross_amount + ServerKey)
 */
export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey || !params.signatureKey) {
    return false;
  }

  const expected = crypto
    .createHash("sha512")
    .update(`${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(params.signatureKey, "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Menentukan apakah status Midtrans berarti pembayaran LUNAS.
 */
export function isMidtransPaymentSettled(
  transactionStatus: string,
  fraudStatus?: string
): boolean {
  if (transactionStatus === "settlement") return true;
  if (transactionStatus === "capture") {
    return !fraudStatus || fraudStatus === "accept";
  }
  return false;
}

/**
 * Aktivasi akun & pembuatan workspace secara idempoten setelah pembayaran PAID.
 * Aman dipanggil berkali-kali dari webhook Midtrans maupun verifikasi klien.
 * Mendukung Guest Checkout (user_id NULL): menandai transaksi PAID dulu,
 * lalu workspace diaktifkan setelah user mengklaim/membuat akun.
 */
export async function activatePaidSubscription(params: {
  orderId: string;
  paymentMethod?: string | null;
}): Promise<{
  activated: boolean;
  workspaceId: string | null;
  alreadyPaid: boolean;
  requiresClaim?: boolean;
  claimToken?: string | null;
}> {
  const admin = createAdminClient();

  // 1. Ambil transaksi subscription berdasarkan order_id
  const { data: subscription, error: subError } = await admin
    .from("subscriptions")
    .select("*")
    .eq("order_id", params.orderId)
    .single();

  if (subError || !subscription) {
    throw new Error(`Subscription not found for order_id: ${params.orderId}`);
  }

  // 2. Update status subscription -> PAID secara atomik (mencegah race condition webhook & verify)
  const { data: transitionedRows } = await admin
    .from("subscriptions")
    .update({
      status: "PAID",
      payment_method: params.paymentMethod ?? subscription.payment_method,
      paid_at: subscription.paid_at ?? new Date().toISOString(),
    })
    .eq("id", subscription.id)
    .neq("status", "PAID")
    .select("id");

  const transitionedToPaid = Boolean(
    transitionedRows && transitionedRows.length > 0
  );

  if (transitionedToPaid) {
    await markReferralCompleted(subscription.order_id);
  }

  if (transitionedToPaid && subscription.promo_code) {
    const { data: promoRow } = await admin
      .from("promo_codes")
      .select("id, used_count")
      .eq("code", subscription.promo_code)
      .maybeSingle();
    if (promoRow) {
      await admin
        .from("promo_codes")
        .update({ used_count: (promoRow.used_count || 0) + 1 })
        .eq("id", promoRow.id);
    }
  }

  // Jika transaksi berasal dari Hybrid Guest Checkout (user_id masih NULL),
  // otomatis buatkan akun (atau tautkan akun lama dengan email sama) langsung di webhook PAID!
  let resolvedUserId = subscription.user_id;
  let passwordSetRequired = Boolean(subscription.password_set_required);

  if (!resolvedUserId) {
    const guestEmail = (subscription.guest_email || "").trim().toLowerCase();
    if (!guestEmail) {
      return {
        activated: false,
        workspaceId: null,
        alreadyPaid: !transitionedToPaid && subscription.status === "PAID",
        requiresClaim: true,
        claimToken: subscription.claim_token ?? null,
      };
    }

    const guestName =
      subscription.guest_name?.trim() || guestEmail.split("@")[0] || "Pengguna";

    // Cek apakah email sudah terdaftar di profiles
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .ilike("email", guestEmail)
      .maybeSingle();

    if (existingProfile) {
      resolvedUserId = existingProfile.id;
      passwordSetRequired = false;
    } else {
      // Auto-create akun baru (langsung email_confirm: true dengan password acak sementara)
      const tempPassword = crypto.randomBytes(24).toString("hex");
      const { data: created, error: createError } =
        await admin.auth.admin.createUser({
          email: guestEmail,
          password: tempPassword,
          email_confirm: true,
          user_metadata: {
            full_name: guestName,
            ...(subscription.guest_whatsapp
              ? { whatsapp: subscription.guest_whatsapp }
              : {}),
          },
        });

      if (created?.user) {
        resolvedUserId = created.user.id;
        passwordSetRequired = true;

        await admin.from("profiles").upsert(
          {
            id: created.user.id,
            full_name: guestName,
            email: guestEmail,
          },
          { onConflict: "id" }
        );
      } else {
        // Fallback jika race condition pembuatan user bersamaan
        const { data: retryProfile } = await admin
          .from("profiles")
          .select("id")
          .ilike("email", guestEmail)
          .maybeSingle();

        if (retryProfile) {
          resolvedUserId = retryProfile.id;
          passwordSetRequired = false;
        } else {
          console.error(
            "[activatePaidSubscription] Auto-create guest user failed:",
            createError
          );
          return {
            activated: false,
            workspaceId: null,
            alreadyPaid: false,
            requiresClaim: true,
            claimToken: subscription.claim_token ?? null,
          };
        }
      }
    }

    // Tautkan user_id ke subscriptions (biarkan claimed_at NULL agar user bisa set password di /claim-account)
    await admin
      .from("subscriptions")
      .update({
        user_id: resolvedUserId,
        password_set_required: passwordSetRequired,
      })
      .eq("id", subscription.id)
      .is("user_id", null);

    await linkReferralToUser(subscription.order_id, resolvedUserId);
  }

  // 3. Ambil profil user
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("*")
    .eq("id", resolvedUserId)
    .single();

  if (profileError || !profile) {
    throw new Error(`Profile not found for user_id: ${resolvedUserId}`);
  }

  // Jika sudah PAID sebelumnya dan sudah punya workspace, kembalikan secara idempoten
  if (
    !transitionedToPaid &&
    subscription.status === "PAID" &&
    profile.has_paid &&
    profile.active_workspace_id
  ) {
    return {
      activated: true,
      workspaceId: profile.active_workspace_id,
      alreadyPaid: true,
      requiresClaim: Boolean(subscription.claim_token && !subscription.claimed_at),
      claimToken: subscription.claim_token ?? null,
    };
  }

  // 4. Pastikan user punya workspace (jika belum, buat workspace baru + tautkan sebagai OWNER)
  let workspaceId = profile.active_workspace_id;

  if (!workspaceId) {
    // Cek apakah sudah ada keanggotaan workspace milik user ini
    const { data: existingMembership } = await admin
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", profile.id)
      .limit(1)
      .maybeSingle();

    if (existingMembership?.workspace_id) {
      workspaceId = existingMembership.workspace_id;
      // Upgrade plan workspace jika user sebelumnya punya workspace dengan plan lebih rendah
      await admin
        .from("workspaces")
        .update({ plan: subscription.plan })
        .eq("id", workspaceId);
    } else {
      const firstName = profile.full_name.split(" ")[0] || "Kami";
      const coupleTitle = `${firstName} & Pasangan`;

      // Coba buat invite_code unik (hingga 5 kali percobaan)
      let createdWorkspaceId: string | null = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        const inviteCode = generateInviteCode(8);
        const { data: newWorkspace, error: wsError } = await admin
          .from("workspaces")
          .insert({
            couple_title: coupleTitle,
            plan: subscription.plan,
            invite_code: inviteCode,
            guest_estimate: 300,
            wedding_budget_target: 150000000,
            onboarding_completed: false,
          })
          .select("id")
          .single();

        if (!wsError && newWorkspace) {
          createdWorkspaceId = newWorkspace.id;
          break;
        }
      }

      if (!createdWorkspaceId) {
        throw new Error("Gagal membuat workspace baru setelah beberapa percobaan.");
      }

      workspaceId = createdWorkspaceId;

      // Tautkan user sebagai OWNER di workspace_members
      const { error: memberError } = await admin.from("workspace_members").insert({
        workspace_id: workspaceId,
        user_id: profile.id,
        role: "OWNER",
      });

      if (memberError) {
        throw new Error(`Gagal menambahkan OWNER ke workspace_members: ${memberError.message}`);
      }
    }
  } else {
    // Jika workspace sudah ada (misal upgrade paket), update plan-nya
    await admin
      .from("workspaces")
      .update({ plan: subscription.plan })
      .eq("id", workspaceId);
  }

  // 5. Aktifkan has_paid = true dan set active_workspace_id di profiles
  const { error: updateProfileError } = await admin
    .from("profiles")
    .update({
      has_paid: true,
      active_workspace_id: workspaceId,
    })
    .eq("id", profile.id);

  if (updateProfileError) {
    throw new Error(`Gagal memperbarui status has_paid profil: ${updateProfileError.message}`);
  }

  // 6. Kirim notifikasi cadangan Email & WhatsApp otomatis (khusus transaksi guest yang baru lunas)
  if (transitionedToPaid && subscription.guest_email) {
    const { data: wsRow } = await admin
      .from("workspaces")
      .select("invite_code")
      .eq("id", workspaceId)
      .maybeSingle();

    const planLabel =
      subscription.plan === "COMPLETE_PASS"
        ? "Complete Couple Pass"
        : "Wedding Only Pass";

    await sendPostPaymentAccessNotifications({
      email: subscription.guest_email,
      name: subscription.guest_name || profile.full_name || "Pasangan",
      whatsapp: subscription.guest_whatsapp ?? null,
      planName: planLabel,
      orderId: subscription.order_id,
      claimToken: subscription.claim_token ?? null,
      inviteCode: wsRow?.invite_code ?? null,
      passwordSetRequired,
    });
  }

  return {
    activated: true,
    workspaceId,
    alreadyPaid: false,
    requiresClaim: Boolean(subscription.claim_token && !subscription.claimed_at),
    claimToken: subscription.claim_token ?? null,
  };
}

/**
 * Menautkan transaksi PAID milik guest (user_id NULL) ke akun user yang baru dibuat / login,
 * lalu langsung mengaktifkan workspace & status has_paid secara idempoten.
 * Mendukung pencarian berdasarkan `claimToken` atau *safety net* `email`.
 */
export async function claimPaidSubscriptionForUser(params: {
  userId: string;
  claimToken?: string | null;
  email?: string | null;
}): Promise<{
  claimed: boolean;
  workspaceId: string | null;
  orderId: string | null;
}> {
  const admin = createAdminClient();
  let targetOrderId: string | null = null;
  let paymentMethod: string | null = null;

  if (params.claimToken) {
    const { data: subByToken } = await admin
      .from("subscriptions")
      .select("id, order_id, user_id, status, payment_method")
      .eq("claim_token", params.claimToken)
      .eq("status", "PAID")
      .maybeSingle();

    if (subByToken) {
      if (subByToken.user_id === params.userId) {
        const res = await activatePaidSubscription({
          orderId: subByToken.order_id,
          paymentMethod: subByToken.payment_method,
        });
        return {
          claimed: true,
          workspaceId: res.workspaceId,
          orderId: subByToken.order_id,
        };
      }
      if (!subByToken.user_id) {
        targetOrderId = subByToken.order_id;
        paymentMethod = subByToken.payment_method;
      }
    }
  }

  if (!targetOrderId && params.email) {
    const normalizedEmail = params.email.trim().toLowerCase();
    const { data: subByEmail } = await admin
      .from("subscriptions")
      .select("id, order_id, payment_method")
      .ilike("guest_email", normalizedEmail)
      .eq("status", "PAID")
      .is("user_id", null)
      .order("paid_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subByEmail) {
      targetOrderId = subByEmail.order_id;
      paymentMethod = subByEmail.payment_method;
    }
  }

  if (!targetOrderId) {
    return { claimed: false, workspaceId: null, orderId: null };
  }

  // Tautkan secara atomik (hanya jika user_id masih NULL)
  const { data: claimedRows, error: claimError } = await admin
    .from("subscriptions")
    .update({
      user_id: params.userId,
      claimed_at: new Date().toISOString(),
    })
    .eq("order_id", targetOrderId)
    .is("user_id", null)
    .select("order_id");

  if (claimError || !claimedRows || claimedRows.length === 0) {
    return { claimed: false, workspaceId: null, orderId: null };
  }

  await linkReferralToUser(targetOrderId, params.userId);

  const activation = await activatePaidSubscription({
    orderId: targetOrderId,
    paymentMethod,
  });

  return {
    claimed: activation.activated,
    workspaceId: activation.workspaceId,
    orderId: targetOrderId,
  };
}
