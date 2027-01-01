import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { claimPaidSubscriptionForUser } from "@/lib/subscription-activation";

const autoClaimSchema = z.object({
  claimToken: z.string().trim().min(16).max(128).optional().nullable(),
});

/**
 * Safety net & klaim akun untuk user yang sudah login:
 * menautkan transaksi PAID milik guest berdasarkan claimToken atau email akun.
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let claimToken: string | null = null;
    try {
      const body = await request.json();
      const parsed = autoClaimSchema.safeParse(body);
      if (parsed.success && parsed.data.claimToken) {
        claimToken = parsed.data.claimToken;
      }
    } catch {
      // Body kosong diperbolehkan (auto-claim by email)
    }

    const result = await claimPaidSubscriptionForUser({
      userId: user.id,
      claimToken,
      email: user.email ?? null,
    });

    return NextResponse.json({
      claimed: result.claimed,
      workspaceId: result.workspaceId,
      orderId: result.orderId,
    });
  } catch (err) {
    console.error("[API /api/auth/auto-claim] Error:", err);
    return NextResponse.json(
      { error: "Gagal memeriksa transaksi yang belum diklaim." },
      { status: 500 }
    );
  }
}
