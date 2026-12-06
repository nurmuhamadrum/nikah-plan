"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Gift,
  LayoutDashboard,
  Mail,
  Play,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import type { HeroContent } from "@/lib/dynamic-config";

const EASE = [0.22, 1, 0.36, 1] as const;

const DEMO_MODULES = [
  {
    href: "/demo",
    icon: LayoutDashboard,
    label: "Beranda & Budget",
    desc: "Sisa dana & porsi keluarga",
  },
  {
    href: "/demo/vendors",
    icon: ReceiptText,
    label: "Vendor & Termin",
    desc: "Jadwal DP & pelunasan",
  },
  {
    href: "/demo/undangan",
    icon: Mail,
    label: "12 Tema Undangan",
    desc: "Edit & pratinjau live",
  },
  {
    href: "/demo/angpao",
    icon: Gift,
    label: "Angpao & Honeymoon",
    desc: "Amplop ke dana liburan",
  },
];

export function HeroSection({
  hero,
  lowestPriceLabel,
}: {
  hero: HeroContent;
  lowestPriceLabel: string;
}) {
  return (
    <section className="relative overflow-hidden px-4 pt-9 pb-10 sm:pt-14 sm:pb-14">
      <div className="relative z-10 mx-auto max-w-4xl">
        {/* Centered Conversion-First Hero */}
        <div className="mx-auto max-w-2xl text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-[#4F6BF6]/20 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#141618] shadow-sm"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            1× Bayar Seumur Hidup · Untuk 2 Akun Pasangan
          </motion.div>

          <motion.h1
            className="font-display text-[2rem] font-bold leading-[1.16] tracking-tight text-[#141618] sm:text-[2.95rem]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: EASE }}
          >
            {hero.headline}{" "}
            <span className="text-[#4F6BF6]">
              {hero.headlineAccent || "Lebih Rapi Berdua"}
            </span>
          </motion.h1>

          <motion.p
            className="mx-auto max-w-xl text-sm leading-relaxed text-[#5F6978] sm:text-[15.5px]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
          >
            Atur budget nikah, jadwal DP vendor, bagi biaya 2 keluarga, buat{" "}
            <strong className="text-[#141618]">
              undangan digital 12 tema anak muda
            </strong>
            , hingga catat angpao &amp; dana honeymoon — semua dalam 1 aplikasi.
          </motion.p>

          {/* Dual High-Intent CTA */}
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: EASE }}
          >
            <Link
              href="/checkout"
              data-track-btn="cta_hero_checkout"
              data-track-section="hero"
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-midnight-btn py-2.5 pl-6 pr-2.5 text-sm font-semibold text-white shadow-card transition-all hover:opacity-95"
            >
              <span>{hero.primaryCta || "Aktifkan Sekarang"}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/demo"
              data-track-btn="cta_hero_demo"
              data-track-section="hero"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#4F6BF6]/30 bg-white px-6 py-3 text-sm font-semibold text-[#4F6BF6] shadow-sm transition-all hover:bg-[#EEF2FF]"
            >
              <Play className="h-4 w-4 fill-current" />
              Coba Demo Gratis (Tanpa Daftar)
            </Link>
          </motion.div>

          {/* Trust Micro-Bar */}
          <motion.div
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-1 text-[11.5px] font-medium text-[#5F6978]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.24 }}
          >
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Mulai {lowestPriceLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#4F6BF6]" />
              QRIS, VA Bank &amp; GoPay
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Garansi 7 Hari Uang Kembali
            </span>
          </motion.div>
        </div>

        {/* Compact Interactive Entry Card ke Real Demo App */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          className="mt-9 rounded-[2rem] border border-black/[0.06] bg-white p-4 sm:p-6 shadow-card"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-black/[0.06]">
            <div>
              <p className="text-xs font-bold text-[#141618]">
                Ingin lihat langsung isi aplikasinya sebelum beli?
              </p>
              <p className="text-[11.5px] text-[#5F6978]">
                Klik modul di bawah ini untuk mencoba langsung aplikasi asli secara gratis (data tidak disimpan ke server).
              </p>
            </div>
            <Link
              href="/demo"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4F6BF6] hover:underline shrink-0"
            >
              Buka Demo Penuh
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {DEMO_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.href}
                  href={mod.href}
                  className="group flex flex-col gap-2 rounded-2xl border border-black/[0.06] bg-[#FAFAFB] p-3.5 transition-all hover:border-[#4F6BF6]/40 hover:bg-[#F5F7FF]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#4F6BF6] shadow-sm border border-black/[0.05]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#727B88] group-hover:text-[#4F6BF6] transition-colors" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#141618]">
                      {mod.label}
                    </p>
                    <p className="text-[11px] text-[#5F6978] leading-snug">
                      {mod.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
