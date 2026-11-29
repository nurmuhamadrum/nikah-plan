import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  calculateUpgradePrice,
  getDynamicPricingPlans,
  validateDynamicPromoCode,
} from "@/lib/dynamic-config";
import { validateReferralCode } from "@/lib/referral";

const promoValidateSchema = z.object({
  code: z.string().trim().min(1).max(32),
  plan: z.enum(["WEDDING_ONLY", "COMPLETE_PASS"]),
  isUpgrade: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = promoValidateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, reason: "Format kode promo tidak valid." },
        { status: 400 }
      );
    }

    const plans = await getDynamicPricingPlans();
    const basePrice = parsed.data.isUpgrade
      ? calculateUpgradePrice(plans)
      : plans[parsed.data.plan].price;

    if (parsed.data.isUpgrade) {
      return NextResponse.json({
        valid: false,
        code: null,
        discountAmount: 0,
        finalAmount: basePrice,
        reason: "Kode promo tidak berlaku untuk transaksi upgrade paket.",
      });
    }

    // 1. Cek kode promo reguler terlebih dahulu
    const result = await validateDynamicPromoCode(parsed.data.code, basePrice);
    if (result.valid) {
      return NextResponse.json(result);
    }

    // 2. Fallback: cek apakah kode referral pasangan (format REF-XXXXXX)
    if (!parsed.data.isUpgrade && parsed.data.code.toUpperCase().startsWith("REF-")) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const refResult = await validateReferralCode(
        parsed.data.code,
        basePrice,
        user?.id ?? null
      );
      if (refResult.valid || refResult.reason) {
        return NextResponse.json(refResult);
      }
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { valid: false, reason: "Gagal memvalidasi kode promo." },
      { status: 500 }
    );
  }
}
