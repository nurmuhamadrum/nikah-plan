"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatIDR } from "@/lib/utils";
import { NikahPlanLogo } from "@/components/brand/logo";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ClaimAccountClientProps {
  claimToken: string;
  orderId: string;
  planName: string;
  amountPaid: number;
  guestEmail: string;
  guestName: string;
  passwordSetRequired: boolean;
  googleAuthEnabled: boolean;
}

export function ClaimAccountClient({
  claimToken,
  orderId,
  planName,
  amountPaid,
  guestEmail,
  guestName,
  passwordSetRequired: initialPasswordSetRequired,
  googleAuthEnabled,
}: ClaimAccountClientProps) {
  const router = useRouter();
  const toast = useToast();

  const [passwordSetRequired, setPasswordSetRequired] = useState(
    initialPasswordSetRequired
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleContinue = async () => {
    setErrorMsg(null);
    setLoadingGoogle(true);
    try {
      const supabase = createClient();
      const nextUrl = `/claim-account?token=${encodeURIComponent(claimToken)}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });
      if (error) {
        setErrorMsg("Gagal menghubungkan ke Google. Silakan gunakan kata sandi.");
        setLoadingGoogle(false);
      }
    } catch {
      setErrorMsg("Terjadi kesalahan saat memulai login Google.");
      setLoadingGoogle(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = createClient();

      if (passwordSetRequired) {
        // 1. Set kata sandi untuk akun yang sudah auto-created saat pembayaran lunas
        const res = await fetch("/api/auth/claim-account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            claimToken,
            password,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          if (data.accountExists) {
            setPasswordSetRequired(false);
          }
          setErrorMsg(data.error || "Gagal menyimpan kata sandi.");
          setSubmitting(false);
          return;
        }

        // 2. Langsung login otomatis di browser & arahkan ke workspace
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: guestEmail,
          password,
        });

        if (signInErr) {
          toast.success(
            "Kata sandi tersimpan!",
            "Silakan masuk menggunakan email & kata sandi yang baru dibuat."
          );
          router.push("/login");
          return;
        }

        toast.success(
          `Selamat datang, ${guestName || "Pasangan"}!`,
          "Akun & Couple Pass Anda sudah aktif."
        );
        router.push("/onboarding");
        router.refresh();
        return;
      }

      // Mode akun sudah terdaftar sebelumnya: masuk dengan kata sandi lama
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: guestEmail,
        password,
      });

      if (signInErr) {
        setErrorMsg("Kata sandi salah. Silakan periksa kembali kata sandi akun Anda.");
        setSubmitting(false);
        return;
      }

      toast.success(
        "Paket Anda sudah aktif!",
        "Selamat datang kembali di NikahPlan."
      );
      router.push("/onboarding");
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen px-4 py-10 flex items-center justify-center overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 -z-10 bg-gradient-to-b from-[#E5EAF8] via-[#EFF2FA] to-transparent"
      />

      <div className="w-full max-w-md space-y-5">
        <div className="flex justify-center">
          <NikahPlanLogo size="md" />
        </div>

        {/* Paid Confirmation Banner */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 flex items-start gap-3 shadow-sm">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="text-xs leading-relaxed text-emerald-950">
            <p className="font-bold text-sm text-emerald-900">
              Pembayaran Berhasil &amp; Paket Aktif!
            </p>
            <p className="mt-0.5 text-emerald-800">
              <span className="font-semibold">{planName}</span> ({formatIDR(amountPaid)}) &bull;{" "}
              <span className="font-mono">{orderId}</span>
            </p>
          </div>
        </div>

        <Card className="rounded-[2rem] border border-black/[0.06] bg-white shadow-card">
          <CardHeader className="pb-4 text-center">
            <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#4F6BF6]/10 px-3 py-1 text-[11px] font-semibold text-[#4F6BF6]">
              <Sparkles className="h-3.5 w-3.5" />
              1 Langkah Terakhir
            </div>
            <CardTitle className="font-display text-2xl text-[#141618]">
              {passwordSetRequired
                ? "Buat Password untuk Akunmu"
                : "Masuk ke Akun Anda"}
            </CardTitle>
            <CardDescription className="text-[#5F6978] text-xs leading-relaxed">
              {passwordSetRequired
                ? "Akun & workspace Anda sudah otomatis aktif. Cukup buat kata sandi untuk masuk sekarang."
                : "Paket sudah otomatis aktif di akun Anda. Masukkan kata sandi untuk langsung mulai."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Compact Email Pill (tidak perlu ketik ulang) */}
            <div className="flex items-center gap-2.5 rounded-xl border border-black/[0.06] bg-cream-50 px-3.5 py-2.5 text-xs">
              <Mail className="h-4 w-4 shrink-0 text-[#4F6BF6]" />
              <div className="min-w-0">
                <p className="text-[10.5px] text-[#5F6978]">Akun terdaftar</p>
                <p className="font-semibold text-[#141618] truncate">
                  {guestEmail}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="claim-password" className="text-xs font-semibold">
                  {passwordSetRequired ? "Buat Kata Sandi" : "Kata Sandi Akun"}
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sage-500" />
                  <Input
                    id="claim-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    autoComplete={
                      passwordSetRequired ? "new-password" : "current-password"
                    }
                    autoFocus
                    className="pl-9 pr-10 h-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sage-500 hover:text-sage-800"
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting || loadingGoogle}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Membuka Workspace...
                  </>
                ) : passwordSetRequired ? (
                  "Simpan Password & Masuk"
                ) : (
                  "Masuk ke Workspace"
                )}
              </Button>
            </form>

            {googleAuthEnabled && (
              <>
                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-black/[0.07]" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                    <span className="bg-white px-2.5 text-sage-500">atau</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-10"
                  onClick={handleGoogleContinue}
                  disabled={loadingGoogle || submitting}
                >
                  {loadingGoogle ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.14-4.06 1.14-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                      />
                    </svg>
                  )}
                  Lanjutkan dengan Google
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
