import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { activatePaidSubscription } from "@/lib/subscription-activation";

const claimAccountSchema = z.object({
  claimToken: z.string().trim().min(16).max(128),
  password: z.string().min(6, "Kata sandi minimal 6 karakter.").max(128),
});

/**
 * Mengatur kata sandi awal untuk akun yang sudah otomatis dibuat saat webhook PAID.
 * Menggunakan token 1x pakai (claimed_at IS NULL && password_set_required === true).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = claimAccountSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message || "Kata sandi minimal 6 karakter.";
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: subscription } = await admin
      .from("subscriptions")
      .select(
        "id, order_id, user_id, status, guest_email, guest_name, claim_token, password_set_required, claimed_at, payment_method"
      )
      .eq("claim_token", parsed.data.claimToken)
      .maybeSingle();

    if (!subscription || subscription.status !== "PAID") {
      return NextResponse.json(
        { error: "Tautan aktivasi tidak valid atau pembayaran belum terverifikasi." },
        { status: 404 }
      );
    }

    if (subscription.claimed_at) {
      return NextResponse.json(
        {
          error: "Kata sandi untuk akun ini sudah diatur sebelumnya. Silakan masuk dengan akun Anda.",
          alreadyClaimed: true,
        },
        { status: 409 }
      );
    }

    // Pastikan auto-provisioning sudah selesai (idempoten jika webhook terlambat)
    let targetUserId = subscription.user_id;
    let passwordSetRequired = Boolean(subscription.password_set_required);

    if (!targetUserId) {
      await activatePaidSubscription({
        orderId: subscription.order_id,
        paymentMethod: subscription.payment_method,
      });
      const { data: refreshed } = await admin
        .from("subscriptions")
        .select("user_id, password_set_required")
        .eq("id", subscription.id)
        .maybeSingle();
      targetUserId = refreshed?.user_id ?? null;
      passwordSetRequired = Boolean(refreshed?.password_set_required);
    }

    if (!targetUserId) {
      return NextResponse.json(
        { error: "Gagal menyiapkan akun. Silakan coba lagi beberapa saat." },
        { status: 500 }
      );
    }

    if (!passwordSetRequired) {
      return NextResponse.json(
        {
          error:
            "Email ini sudah memiliki akun sebelumnya. Silakan masuk dengan kata sandi akun Anda.",
          accountExists: true,
        },
        { status: 409 }
      );
    }

    // Tandai claimed_at secara atomik (mencegah token dipakai 2x)
    const { data: lockedRows } = await admin
      .from("subscriptions")
      .update({
        claimed_at: new Date().toISOString(),
        password_set_required: false,
      })
      .eq("id", subscription.id)
      .is("claimed_at", null)
      .select("id");

    if (!lockedRows || lockedRows.length === 0) {
      return NextResponse.json(
        {
          error: "Tautan aktivasi ini sudah digunakan. Silakan masuk dengan kata sandi Anda.",
          alreadyClaimed: true,
        },
        { status: 409 }
      );
    }

    const { error: updateErr } = await admin.auth.admin.updateUserById(
      targetUserId,
      {
        password: parsed.data.password,
        email_confirm: true,
      }
    );

    if (updateErr) {
      console.error("[API /api/auth/claim-account] updateUserById failed:", updateErr);
      // Rollback flag agar user bisa mencoba lagi
      await admin
        .from("subscriptions")
        .update({ claimed_at: null, password_set_required: true })
        .eq("id", subscription.id);
      return NextResponse.json(
        { error: "Gagal menyimpan kata sandi. Silakan coba lagi." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      email: (subscription.guest_email || "").trim().toLowerCase(),
    });
  } catch (err) {
    console.error("[API /api/auth/claim-account] Error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan kata sandi." },
      { status: 500 }
    );
  }
}
