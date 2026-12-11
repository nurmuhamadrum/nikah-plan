"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Gift,
  Heart,
  LayoutDashboard,
  Mail,
  Plane,
  Play,
  ReceiptText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { HeroContent } from "@/lib/dynamic-config";
import { LogoMark } from "@/components/brand/logo-mark";
import { HeroRomanticBackdrop } from "@/components/landing/hero-romantic-backdrop";

const EASE = [0.22, 1, 0.36, 1] as const;
const SCENE_DURATION_MS = 4800;

interface StoryScene {
  id: "budget" | "invitation" | "honeymoon";
  shortLabel: string;
  eyebrow: string;
  title: string;
  desc: string;
  ctaLabel: string;
  ctaHref: string;
  trackId: string;
}

const STORY_SCENES: StoryScene[] = [
  {
    id: "budget",
    shortLabel: "Budget Berdua",
    eyebrow: "01 · Transparan & Tenang",
    title: "Atur anggaran & termin DP berdua tanpa drama",
    desc: "Pisahkan tabungan bersama, porsi keluarga pria, dan keluarga wanita — tersinkronisasi otomatis di HP kalian berdua.",
    ctaLabel: "Coba Beranda Demo",
    ctaHref: "/demo",
    trackId: "cta_story_budget",
  },
  {
    id: "invitation",
    shortLabel: "12 Tema Undangan",
    eyebrow: "02 · Romantis & Kekinian",
    title: "Bagikan kabar bahagia lewat undangan digital estetik",
    desc: "Pilih dari 12 desain siap pakai (Koran Indie, Aura Glass, hingga Adat Jawa), lengkapi musik ambient & kirim personal ke WA tamu.",
    ctaLabel: "Lihat 12 Tema Undangan",
    ctaHref: "#tema",
    trackId: "cta_story_invitation",
  },
  {
    id: "honeymoon",
    shortLabel: "Angpao & Honeymoon",
    eyebrow: "03 · Dari Resepsi ke Liburan",
    title: "Alirkan angpao resepsi ke dompet bulan madu impian",
    desc: "Catat amplop tunai, transfer, & kado fisik tamu resepsi lalu arahkan langsung ke dana honeymoon dalam berbagai mata uang.",
    ctaLabel: "Coba Angpao & Honeymoon",
    ctaHref: "/demo/angpao",
    trackId: "cta_story_honeymoon",
  },
];

const DEMO_MODULES = [
  {
    href: "/demo",
    icon: LayoutDashboard,
    label: "Beranda & Budget",
    desc: "Sisa dana & porsi keluarga",
    trackId: "cta_hero_mod_dashboard",
  },
  {
    href: "/demo/vendors",
    icon: ReceiptText,
    label: "Vendor & Termin",
    desc: "Jadwal DP & pelunasan",
    trackId: "cta_hero_mod_vendors",
  },
  {
    href: "/demo/undangan",
    icon: Mail,
    label: "12 Tema Undangan",
    desc: "Edit & pratinjau live",
    trackId: "cta_hero_mod_undangan",
  },
  {
    href: "/demo/angpao",
    icon: Gift,
    label: "Angpao & Honeymoon",
    desc: "Amplop ke dana liburan",
    trackId: "cta_hero_mod_angpao",
  },
];

function SceneVisualCard({ sceneId }: { sceneId: StoryScene["id"] }) {
  if (sceneId === "budget") {
    return (
      <div className="relative space-y-2.5">
        <div className="rounded-2xl border border-white/15 bg-white/[0.08] backdrop-blur-md p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-white/60">
                Sisa Anggaran Tersedia
              </p>
              <p className="font-display text-xl sm:text-2xl font-bold tabular-nums text-white">
                Rp 94.000.000
              </p>
            </div>
            <span className="rounded-full bg-emerald-400/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-300">
              Aman · 78%
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/15 flex">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "62%" }}
                transition={{ duration: 0.7, ease: EASE }}
                className="h-full bg-[#4F6BF6]"
              />
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "22%" }}
                transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
                className="h-full bg-[#E09F3E]"
              />
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "16%" }}
                transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
                className="h-full bg-pink-400"
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-white/70">
              <span>● Bersama 62%</span>
              <span>● Pria 22%</span>
              <span>● Wanita 16%</span>
            </div>
          </div>
        </div>

        {/* Floating Couple Sync Notification */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2, ease: EASE }}
          className="flex items-center gap-2.5 rounded-xl border border-[#E09F3E]/30 bg-[#1F243D]/95 px-3.5 py-2 shadow-lg"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E09F3E]/20 text-[#F5C26B] shrink-0">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <p className="text-[11px] text-white/90 leading-snug">
            <strong className="text-white">Nadya</strong> baru melunasi DP
            Katering — hemat{" "}
            <span className="font-semibold text-emerald-300">Rp 4.000.000</span>
          </p>
        </motion.div>
      </div>
    );
  }

  if (sceneId === "invitation") {
    return (
      <div className="relative space-y-2.5">
        <div className="relative overflow-hidden rounded-2xl border border-[#E09F3E]/30 bg-gradient-to-br from-[#2B1F14] via-[#1D1624] to-[#1A2138] p-4 text-center space-y-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 right-0 h-28 w-28 rounded-full bg-[#E09F3E]/20 blur-2xl"
          />
          <p className="relative text-[9px] font-bold uppercase tracking-[0.22em] text-[#E6D3B3]">
            THE WEDDING OF
          </p>
          <p className="relative font-script text-3xl text-[#FCFBF7] leading-tight">
            Dimas &amp; Nadya
          </p>
          <p className="relative text-[10.5px] text-white/75">
            Sabtu, 18 Oktober 2026 · Pendopo Taman Sari
          </p>
          <div className="relative pt-1 flex items-center justify-center gap-1.5">
            <span className="rounded-full bg-[#E09F3E] px-3 py-1 text-[10px] font-bold text-[#141618]">
              Buka Undangan
            </span>
            <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/85">
              ♪ Piano Romantis
            </span>
          </div>
        </div>

        {/* Floating Live RSVP Toast */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2, ease: EASE }}
          className="flex items-center gap-2.5 rounded-xl border border-pink-400/30 bg-[#1F243D]/95 px-3.5 py-2 shadow-lg"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pink-400/20 text-pink-300 shrink-0">
            <Heart className="h-3.5 w-3.5 fill-current" />
          </span>
          <p className="text-[11px] text-white/90 leading-snug">
            <strong className="text-white">Rizky &amp; Dinda</strong>{" "}
            konfirmasi{" "}
            <span className="font-semibold text-emerald-300">
              Hadir (2 tamu)
            </span>{" "}
            · &ldquo;Lancar sampai hari H!&rdquo;
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative space-y-2.5">
      <div className="rounded-2xl border border-white/15 bg-white/[0.08] backdrop-blur-md p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4F6BF6]/25 text-[#9BB0FF]">
              <Plane className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">
                Dompet Honeymoon · Bali &amp; Ubud
              </p>
              <p className="text-[10px] text-white/65">
                Dari alokasi angpao &amp; tabungan berdua
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-400/15 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
            100%
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <span className="text-[10.5px] text-white/70">Dana Terkumpul</span>
            <span className="font-display text-lg font-bold tabular-nums text-[#F5C26B]">
              Rp 18.500.000
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.75, ease: EASE }}
              className="h-full rounded-full bg-gradient-to-r from-[#4F6BF6] via-[#8BA2FF] to-[#E09F3E]"
            />
          </div>
        </div>
      </div>

      {/* Floating Allocation Chip */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2, ease: EASE }}
        className="flex items-center gap-2.5 rounded-xl border border-emerald-400/30 bg-[#1F243D]/95 px-3.5 py-2 shadow-lg"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300 shrink-0">
          <Gift className="h-3.5 w-3.5" />
        </span>
        <p className="text-[11px] text-white/90 leading-snug">
          <strong className="text-white">+Rp 5.000.000</strong> dari amplop
          resepsi dialokasikan ke Villa Ubud &amp; Tiket PP
        </p>
      </motion.div>
    </div>
  );
}

export function HeroSection({
  hero,
  lowestPriceLabel,
}: {
  hero: HeroContent;
  lowestPriceLabel: string;
}) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % STORY_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeScene = STORY_SCENES[sceneIdx];

  return (
    <section className="relative overflow-hidden px-4 pt-7 pb-10 sm:pt-12 sm:pb-14">
      {/* Atmosfer Romantis: Pendar Champagne-Blush, Ranting Botani & Kelopak Mengambang */}
      <HeroRomanticBackdrop />

      <div className="relative z-10 mx-auto max-w-4xl">
        {/* Centered Romantic & Conversion-First Hero */}
        <div className="mx-auto max-w-2xl text-center space-y-4">
          {/* Ornamen Cincin Bertaut + Kaligrafi Romantis */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="flex flex-col items-center gap-2"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E09F3E]/25 bg-white/90 backdrop-blur-sm px-3.5 py-1 text-[11px] font-semibold text-[#141618] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              1× Bayar Seumur Hidup · Untuk 2 Akun Pasangan
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#E09F3E]/60" />
              <LogoMark variant="light" className="h-5 opacity-90" />
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#E09F3E]/60" />
            </div>

            <p className="font-script text-[1.65rem] sm:text-[2rem] leading-none text-[#4F6BF6]">
              Untuk Hari Bahagia Kalian
            </p>
          </motion.div>

          {/* Headline + Hand-Drawn Warm Gold Underline Animation */}
          <motion.h1
            className="font-display text-[2rem] font-bold leading-[1.16] tracking-tight text-[#141618] sm:text-[3rem]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
          >
            {hero.headline}{" "}
            <span className="relative inline-block text-[#4F6BF6]">
              <span>{hero.headlineAccent || "Lebih Rapi Berdua"}</span>
              <svg
                viewBox="0 0 260 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-0 w-full h-3 sm:h-3.5 overflow-visible"
              >
                <motion.path
                  d="M4 11.5C68 3.5 192 2.5 256 10.5"
                  stroke="#E09F3E"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.95, delay: 0.35, ease: EASE }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            className="mx-auto max-w-xl pt-1 text-sm leading-relaxed text-[#5F6978] sm:text-[15.5px]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: EASE }}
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
            transition={{ duration: 0.45, delay: 0.2, ease: EASE }}
          >
            <Link
              href="/checkout"
              data-track-btn="cta_hero_checkout"
              data-track-section="hero"
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-midnight-btn py-2.5 pl-6 pr-2.5 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:opacity-95"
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
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#4F6BF6]/30 bg-white/95 backdrop-blur-sm px-6 py-3 text-sm font-semibold text-[#4F6BF6] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#EEF2FF]"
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
            transition={{ duration: 0.5, delay: 0.26 }}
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

        {/* Cinematic Romantic Story Stage + 4 Interactive Demo Shortcuts */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28, ease: EASE }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="mt-9 overflow-hidden rounded-[2rem] border border-black/[0.06] bg-white shadow-card"
        >
          {/* Top Cinematic Animated Reel (Midnight Velvet + Gold Bokeh) */}
          <div className="relative overflow-hidden bg-midnight-luxury p-5 sm:p-7 text-white">
            {/* Subtle Romantic Shimmer Accents */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full bg-[#E09F3E]/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -left-10 h-44 w-44 rounded-full bg-[#4F6BF6]/20 blur-3xl"
            />

            {/* Stage Top Header: Couple Title + 3 Scene Selector Pills */}
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 border border-white/15 text-[#F5C26B] shrink-0">
                  <Heart className="h-3.5 w-3.5 fill-current" />
                </span>
                <div>
                  <p className="font-script text-xl leading-none text-[#FCFBF7]">
                    Dimas &amp; Nadya
                  </p>
                  <p className="text-[10.5px] text-white/65 mt-0.5">
                    Kisah persiapan nikah dalam 1 genggaman · H-91 Hari
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Adegan cerita NikahPlan"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 p-1 self-start sm:self-auto max-w-full overflow-x-auto no-scrollbar"
              >
                {STORY_SCENES.map((scene, idx) => {
                  const isActive = idx === sceneIdx;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSceneIdx(idx)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all whitespace-nowrap ${
                        isActive
                          ? "bg-white text-[#141618] shadow-sm"
                          : "text-white/75 hover:text-white"
                      }`}
                    >
                      {scene.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Animated Scene Content */}
            <div className="relative z-10 pt-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScene.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
                >
                  {/* Storytelling Copy */}
                  <div className="md:col-span-6 space-y-3 text-left">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F5C26B]">
                      {activeScene.eyebrow}
                    </span>
                    <h2 className="font-display text-lg sm:text-2xl font-bold leading-snug text-white">
                      {activeScene.title}
                    </h2>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-white/75">
                      {activeScene.desc}
                    </p>
                    <div className="pt-1">
                      <Link
                        href={activeScene.ctaHref}
                        data-track-btn={activeScene.trackId}
                        data-track-section="hero_story"
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#141618] hover:bg-[#F4F5F7] transition-colors"
                      >
                        {activeScene.ctaLabel}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Animated Interactive Visual Card */}
                  <div className="md:col-span-6">
                    <SceneVisualCard sceneId={activeScene.id} />
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Progress Dots / Bars */}
              <div className="mt-5 flex items-center gap-1.5">
                {STORY_SCENES.map((scene, idx) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setSceneIdx(idx)}
                    aria-label={`Lihat adegan ${scene.shortLabel}`}
                    className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/15"
                  >
                    {idx === sceneIdx && (
                      <motion.span
                        key={`${scene.id}-${isPaused ? "paused" : "run"}`}
                        initial={{ width: "0%" }}
                        animate={{ width: isPaused ? "100%" : "100%" }}
                        transition={{
                          duration: isPaused ? 0.2 : SCENE_DURATION_MS / 1000,
                          ease: "linear",
                        }}
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#8BA2FF] to-[#E09F3E]"
                      />
                    )}
                    {idx < sceneIdx && (
                      <span className="absolute inset-0 rounded-full bg-white/45" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Interactive Demo App Shortcuts */}
          <div className="p-4 sm:p-5 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5">
              <p className="text-xs font-bold text-[#141618]">
                Atau langsung coba modul asli aplikasinya secara gratis{" "}
                <span className="font-normal text-[#5F6978]">
                  (tanpa daftar &amp; data tidak disimpan ke server)
                </span>
              </p>
              <Link
                href="/demo"
                data-track-btn="cta_hero_demo_full"
                data-track-section="hero"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4F6BF6] hover:underline shrink-0"
              >
                Buka Demo Penuh
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {DEMO_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    data-track-btn={mod.trackId}
                    data-track-section="hero"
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
          </div>
        </motion.div>
      </div>
    </section>
  );
}
