import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { activatePaidSubscription } from "@/lib/subscription-activation";
import { getDynamicPricingPlans } from "@/lib/dynamic-config";
import { NikahPlanLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClaimAccountClient } from "./claim-account-client";

export const metadata: Metadata = {
  title: "Buat Kata Sandi Akun",
  description:
    "Pembayaran berhasil! Buat kata sandi akun Anda dalam 1 langkah untuk langsung masuk ke workspace NikahPlan.",
};

export default async function ClaimAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = params.token?.trim() || "";

  if (!token) {
    redirect("/checkout");
  }

  const admin = createAdminClient();
  let { data: subscription } = await admin
    .from("subscriptions")
    .select(
      "id, order_id, user_id, plan, amount, status, guest_email, guest_name, password_set_required, claimed_at, payment_method"
    )
    .eq("claim_token", token)
    .maybeSingle();

  if (!subscription || subscription.status !== "PAID") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-canvas">
        <Card className="w-full max-w-md rounded-[2rem] border border-black/[0.06] bg-white shadow-card">
          <CardHeader className="text-center space-y-3">
            <div className="mx-auto">
              <NikahPlanLogo size="md" />
            </div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <CardTitle className="font-display text-xl text-[#323338]">
              Tautan Aktivasi Tidak Valid
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center text-sm text-[#535768]">
            <p>
              Tautan aktivasi ini tidak ditemukan atau pembayaran Anda belum terverifikasi. Jika Anda sudah membayar, silakan masuk menggunakan email yang dipakai saat checkout — paket Anda sudah aktif otomatis.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <Button asChild className="w-full">
                <Link href="/login">Masuk ke Akun</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/checkout">Kembali ke Checkout</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Pastikan auto-provisioning selesai jika belum punya user_id
  if (!subscription.user_id) {
    await activatePaidSubscription({
      orderId: subscription.order_id,
      paymentMethod: subscription.payment_method,
    });
    const { data: refreshed } = await admin
      .from("subscriptions")
      .select(
        "id, order_id, user_id, plan, amount, status, guest_email, guest_name, password_set_required, claimed_at, payment_method"
      )
      .eq("id", subscription.id)
      .maybeSingle();
    if (refreshed) {
      subscription = refreshed;
    }
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Jika user sudah login dengan akun tersebut (misal kembali dari Google OAuth), langsung arahkan masuk
  if (user && subscription.user_id === user.id) {
    if (!subscription.claimed_at) {
      await admin
        .from("subscriptions")
        .update({
          claimed_at: new Date().toISOString(),
          password_set_required: false,
        })
        .eq("id", subscription.id);
    }

    const { data: profile } = await admin
      .from("profiles")
      .select("active_workspace_id")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.active_workspace_id) {
      const { data: ws } = await admin
        .from("workspaces")
        .select("onboarding_completed")
        .eq("id", profile.active_workspace_id)
        .maybeSingle();
      if (ws?.onboarding_completed) {
        redirect("/dashboard");
      }
    }
    redirect("/onboarding");
  }

  // Jika token sudah pernah dipakai untuk set password
  if (subscription.claimed_at) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-canvas">
        <Card className="w-full max-w-md rounded-[2rem] border border-black/[0.06] bg-white shadow-card">
          <CardHeader className="text-center space-y-3">
            <div className="mx-auto">
              <NikahPlanLogo size="md" />
            </div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <CardTitle className="font-display text-xl text-[#323338]">
              Akun &amp; Paket Sudah Aktif
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center text-sm text-[#535768]">
            <p>
              Akun untuk transaksi{" "}
              <span className="font-mono font-semibold text-[#323338]">
                {subscription.order_id}
              </span>{" "}
              sudah diaktifkan. Silakan masuk untuk mengakses workspace pernikahan Anda.
            </p>
            <Button asChild className="w-full">
              <Link href="/login">Masuk ke Akun</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const guestEmail = (subscription.guest_email || "").trim().toLowerCase();
  const plans = await getDynamicPricingPlans();
  const planName = plans[subscription.plan]?.name || subscription.plan;
  const googleAuthEnabled =
    process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "true";

  return (
    <ClaimAccountClient
      claimToken={token}
      orderId={subscription.order_id}
      planName={planName}
      amountPaid={Number(subscription.amount) || 0}
      guestEmail={guestEmail}
      guestName={subscription.guest_name || ""}
      passwordSetRequired={Boolean(subscription.password_set_required)}
      googleAuthEnabled={googleAuthEnabled}
    />
  );
}
