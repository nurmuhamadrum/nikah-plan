import { createAdminClient } from "@/lib/supabase/admin";

export const REFERRAL_DISCOUNT_AMOUNT = 20000;

export function buildFallbackReferralCode(workspaceId: string): string {
  const clean = workspaceId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase();
  return `REF-${clean || "NIKAH1"}`;
}

export interface ReferralValidationResult {
  valid: boolean;
  code: string | null;
  discountAmount: number;
  finalAmount: number;
  description?: string;
  reason?: string;
  isReferral: boolean;
  referrerWorkspaceId?: string;
}

/**
 * Validasi kode referral pasangan (format REF-XXXXXX atau kode kustom di workspaces.referral_code).
 * Mencegah self-referral jika `currentUserId` adalah anggota workspace pemilik kode.
 */
export async function validateReferralCode(
  rawCode: string | null | undefined,
  basePrice: number,
  currentUserId?: string | null
): Promise<ReferralValidationResult> {
  const normalized = (rawCode || "").trim().toUpperCase();
  if (!normalized || !normalized.startsWith("REF-")) {
    return {
      valid: false,
      isReferral: false,
      code: null,
      discountAmount: 0,
      finalAmount: basePrice,
    };
  }

  try {
    const admin = createAdminClient();
    const { data: ws, error } = await admin
      .from("workspaces")
      .select("id, couple_title, referral_code")
      .ilike("referral_code", normalized)
      .maybeSingle();

    if (error || !ws) {
      return {
        valid: false,
        isReferral: false,
        code: null,
        discountAmount: 0,
        finalAmount: basePrice,
        reason: "Kode referral tidak ditemukan.",
      };
    }

    if (currentUserId) {
      const { data: ownMember } = await admin
        .from("workspace_members")
        .select("id")
        .eq("workspace_id", ws.id)
        .eq("user_id", currentUserId)
        .maybeSingle();

      if (ownMember) {
        return {
          valid: false,
          isReferral: true,
          code: null,
          discountAmount: 0,
          finalAmount: basePrice,
          reason: "Anda tidak dapat menggunakan kode referral milik sendiri.",
        };
      }
    }

    const discountAmount = Math.min(basePrice - 1000, REFERRAL_DISCOUNT_AMOUNT);
    const safeDiscount = Math.max(0, discountAmount);
    const finalAmount = Math.max(1000, basePrice - safeDiscount);

    return {
      valid: true,
      isReferral: true,
      referrerWorkspaceId: ws.id,
      code: (ws.referral_code || normalized).toUpperCase(),
      discountAmount: safeDiscount,
      finalAmount,
      description: `Diskon Referral Pasangan (${ws.couple_title})`,
    };
  } catch {
    return {
      valid: false,
      isReferral: false,
      code: null,
      discountAmount: 0,
      finalAmount: basePrice,
    };
  }
}

export async function recordPendingReferral(params: {
  referrerWorkspaceId: string;
  referredUserId: string | null;
  orderId: string;
  referralCode: string;
  discountAmount: number;
}): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin.from("referral_redemptions").upsert(
      {
        referrer_workspace_id: params.referrerWorkspaceId,
        referred_user_id: params.referredUserId,
        order_id: params.orderId,
        referral_code: params.referralCode,
        discount_amount: params.discountAmount,
        status: "PENDING",
      },
      { onConflict: "order_id" }
    );
  } catch {
    // Graceful jika Migration 009/010 belum dijalankan
  }
}

export async function linkReferralToUser(
  orderId: string,
  userId: string
): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin
      .from("referral_redemptions")
      .update({ referred_user_id: userId })
      .eq("order_id", orderId)
      .is("referred_user_id", null);
  } catch {
    // Graceful fallback
  }
}

export async function markReferralCompleted(orderId: string): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin
      .from("referral_redemptions")
      .update({
        status: "COMPLETED",
        completed_at: new Date().toISOString(),
      })
      .eq("order_id", orderId)
      .eq("status", "PENDING");
  } catch {
    // Graceful jika Migration 009 belum dijalankan
  }
}
