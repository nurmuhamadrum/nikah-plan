"use client";

import Link from "next/link";
import { CheckCircle2, Lock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface CompletePassGateProps {
  title: string;
  description: string;
  highlights: { title: string; detail: string }[];
  badgeLabel?: string;
}

/**
 * Paywall / Upgrade Wall konsisten untuk seluruh modul eksklusif Complete Couple Pass
 * (Tabungan Bersama, Rundown Acara, Dokumen KUA & Legal, Seserahan & Hadiah, Checklist & Timeline).
 */
export function CompletePassGate({
  title,
  description,
  highlights,
  badgeLabel = "Eksklusif Complete Couple Pass",
}: CompletePassGateProps) {
  return (
    <div className="space-y-5 pb-8">
      <Card className="relative overflow-hidden rounded-[24px] border-0 bg-[#323338] text-white shadow-lift">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#6161ff]/25 blur-3xl"
        />
        <CardContent className="relative z-10 p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-[#fdab3d] border border-white/20">
            <Lock className="h-7 w-7" />
          </div>
          <Badge
            variant="outline"
            className="border-white/25 bg-white/10 text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#fdab3d]" />
            {badgeLabel}
          </Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 max-w-lg mx-auto leading-relaxed">
            {description}
          </p>
          <div className="pt-2">
            <Button asChild size="lg">
              <Link href="/checkout?upgrade=1">
                Upgrade ke Complete Couple Pass
                <Sparkles className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[24px] border border-[#dddfeb] bg-white shadow-card">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="text-center space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6161ff]">
              Yang Anda Dapatkan Setelah Upgrade
            </p>
            <h2 className="font-display text-lg font-semibold text-[#323338]">
              1× Bayar Selisih, Terbuka Seumur Hidup untuk Berdua
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-[#dddfeb] bg-[#f0f3ff]/55 p-4"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#6161ff]/15 text-[#6161ff]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#323338]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#535768] mt-0.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
