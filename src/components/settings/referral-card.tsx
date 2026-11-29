"use client";

import { useState } from "react";
import { Check, Copy, Gift, MessageCircle, Sparkles } from "lucide-react";
import { formatIDR } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ReferralCardProps {
  referralCode: string;
  referralUrl: string;
  completedCount: number;
  discountPerFriend?: number;
}

export function ReferralCard({
  referralCode,
  referralUrl,
  completedCount,
  discountPerFriend = 20000,
}: ReferralCardProps) {
  const toast = useToast();
  const [copiedKind, setCopiedKind] = useState<"code" | "link" | null>(null);

  const handleCopy = async (kind: "code" | "link", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKind(kind);
      toast.success(
        kind === "code" ? "Kode referral disalin" : "Tautan referral disalin",
        value
      );
      trackEvent("share_referral", { source: kind, code: referralCode });
      setTimeout(() => setCopiedKind(null), 2000);
    } catch {
      toast.error("Gagal menyalin ke clipboard.");
    }
  };

  const waMessage = `Hai! Lagi siapin nikah juga ya? Aku pakai NikahPlan buat atur budget nikah, termin vendor, undangan online & honeymoon. Pakai kode referral *${referralCode}* biar langsung dapat diskon ${formatIDR(discountPerFriend)} di sini: ${referralUrl}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

  return (
    <Card className="rounded-3xl border border-[#E09F3E]/30 bg-gradient-to-br from-[#FFFBF2] via-white to-[#F7F9FF] shadow-card">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base inline-flex items-center gap-2">
            <Gift className="h-4.5 w-4.5 text-[#E09F3E]" />
            Program Referral Pasangan
          </CardTitle>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E09F3E]/30 bg-[#FFF5DF] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A6518]">
            <Sparkles className="h-3 w-3 text-[#E09F3E]" />
            {completedCount} pasangan bergabung
          </span>
        </div>
        <CardDescription>
          Ajak teman atau saudara yang sedang menyiapkan pernikahan — mereka
          langsung mendapat potongan{" "}
          <strong>{formatIDR(discountPerFriend)}</strong> saat checkout!
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-black/[0.08] bg-white px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#5F6978]">
              Kode Referral Anda
            </p>
            <p className="font-mono text-base font-extrabold tracking-wider text-[#141618]">
              {referralCode}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => handleCopy("code", referralCode)}
          >
            {copiedKind === "code" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Kode Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Salin Kode
              </>
            )}
          </Button>
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-[#F4F5F7] px-3 py-2 font-mono text-[11px] text-[#5F6978] truncate">
          {referralUrl}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => handleCopy("link", referralUrl)}
          >
            {copiedKind === "link" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Link Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Salin Link Referral
              </>
            )}
          </Button>
          <Button asChild size="sm" variant="sage" className="w-full">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("share_referral", {
                  source: "whatsapp",
                  code: referralCode,
                })
              }
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Bagikan ke WhatsApp
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
