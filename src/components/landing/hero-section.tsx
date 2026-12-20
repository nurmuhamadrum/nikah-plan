"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Gift,
  LayoutDashboard,
  Loader2,
  Mail,
  Play,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import type { HeroContent } from "@/lib/dynamic-config";
import {
  MaskedWordReveal,
  RotatingAccentText,
  type AccentPhrase,
} from "./hero-text-effects";
import { DemoLoadingLink } from "./demo-loading-link";

const EASE = [0.22, 1, 0.36, 1] as const;
const SCENE_DURATION_MS = 5000;

interface BoardRow {
  item: string;
  owner: string;
  ownerBg: string;
  statusLabel: string;
  statusBg: string;
  statusText: string;
  amount: string;
}

interface StoryScene {
  id: "budget" | "invitation" | "honeymoon";
  tabLabel: string;
  boardTitle: string;
  boardAccent: string;
  summaryPill: string;
  ctaLabel: string;
  ctaHref: string;
  trackId: string;
  rows: BoardRow[];
}

const STORY_SCENES: StoryScene[] = [
  {
    id: "budget",
    tabLabel: "Budget & Termin",
    boardTitle: "Papan Rencana Nikah · Dimas & Nadya",
    boardAccent: "#6161ff",
    summaryPill: "Sisa Budget Rp 94.000.000",
    ctaLabel: "Coba Beranda Demo",
    ctaHref: "/demo",
    trackId: "cta_story_budget",
    rows: [
      {
        item: "Gedung & Katering (600 pax)",
        owner: "D & N",
        ownerBg: "#dbdbff",
        statusLabel: "Lunas",
        statusBg: "#2a5c4e",
        statusText: "#ffffff",
        amount: "Rp 54.000.000",
      },
      {
        item: "Dekorasi, Lighting & Foto",
        owner: "Pria",
        ownerBg: "#92c2f4",
        statusLabel: "DP 50%",
        statusBg: "#fdab3d",
        statusText: "#323338",
        amount: "Rp 22.000.000",
      },
      {
        item: "Busana Pengantin & MUA",
        owner: "Wanita",
        ownerBg: "#fcd0f8",
        statusLabel: "Jadwal H-14",
        statusBg: "#ffcc00",
        statusText: "#323338",
        amount: "Rp 14.500.000",
      },
      {
        item: "WO, Seserahan & KUA",
        owner: "D & N",
        ownerBg: "#edf1fc",
        statusLabel: "Hemat 4 jt",
        statusBg: "#9d50dd",
        statusText: "#ffffff",
        amount: "Rp 11.500.000",
      },
    ],
  },
  {
    id: "invitation",
    tabLabel: "12 Tema Undangan",
    boardTitle: "Studio Undangan Digital · 12 Tema Siap Pakai",
    boardAccent: "#9d50dd",
    summaryPill: "84 Tamu Konfirmasi Hadir",
    ctaLabel: "Lihat 12 Tema Undangan",
    ctaHref: "#tema",
    trackId: "cta_story_invitation",
    rows: [
      {
        item: "The Wedding Times (Koran Indie)",
        owner: "Baru",
        ownerBg: "#dbdbff",
        statusLabel: "Live · Publik",
        statusBg: "#2a5c4e",
        statusText: "#ffffff",
        amount: "Musik Piano",
      },
      {
        item: "Aura Glass (Pastel Y2K)",
        owner: "Baru",
        ownerBg: "#fcd0f8",
        statusLabel: "Gen-Z Favorit",
        statusBg: "#9d50dd",
        statusText: "#ffffff",
        amount: "Kirim WA",
      },
      {
        item: "Rizky & Dinda (Grup Kuliah)",
        owner: "2 pax",
        ownerBg: "#92c2f4",
        statusLabel: "Hadir",
        statusBg: "#0073ea",
        statusText: "#ffffff",
        amount: "RSVP Masuk",
      },
      {
        item: "Budi Santoso & Keluarga",
        owner: "2 pax",
        ownerBg: "#edf1fc",
        statusLabel: "Menunggu",
        statusBg: "#fdab3d",
        statusText: "#323338",
        amount: "Kirim Pengingat",
      },
    ],
  },
  {
    id: "honeymoon",
    tabLabel: "Angpao & Honeymoon",
    boardTitle: "Jembatan Angpao → Dompet Honeymoon Bali",
    boardAccent: "#0073ea",
    summaryPill: "100% Terdanai · Rp 18,5 jt",
    ctaLabel: "Coba Angpao & Honeymoon",
    ctaHref: "/demo/angpao",
    trackId: "cta_story_honeymoon",
    rows: [
      {
        item: "Rekap Amplop Tunai & Transfer",
        owner: "Resepsi",
        ownerBg: "#dbdbff",
        statusLabel: "Tercatat",
        statusBg: "#2a5c4e",
        statusText: "#ffffff",
        amount: "+Rp 24.500.000",
      },
      {
        item: "Tiket Pesawat PP & Villa Ubud",
        owner: "Bali",
        ownerBg: "#92c2f4",
        statusLabel: "Siap Berangkat",
        statusBg: "#0073ea",
        statusText: "#ffffff",
        amount: "Rp 11.000.000",
      },
      {
        item: "Kuliner, Spa & Wisata Harian",
        owner: "IDR/USD",
        ownerBg: "#fcd0f8",
        statusLabel: "Teralokasi",
        statusBg: "#9d50dd",
        statusText: "#ffffff",
        amount: "Rp 7.500.000",
      },
      {
        item: "Cadangan Dana Rumah Tangga",
        owner: "D & N",
        ownerBg: "#edf1fc",
        statusLabel: "Saldo Aman",
        statusBg: "#fdab3d",
        statusText: "#323338",
        amount: "Rp 6.000.000",
      },
    ],
  },
];

const DEMO_MODULES = [
  {
    href: "/demo",
    icon: LayoutDashboard,
    label: "Beranda & Budget",
    desc: "Sisa dana & bagi biaya 2 keluarga",
    pastelBg: "bg-[#dbdbff]",
    iconColor: "text-[#323338]",
    trackId: "cta_hero_mod_dashboard",
  },
  {
    href: "/demo/vendors",
    icon: ReceiptText,
    label: "Vendor & Termin",
    desc: "Jadwal DP, pelunasan & pengingat",
    pastelBg: "bg-[#fdab3d]/25",
    iconColor: "text-[#323338]",
    trackId: "cta_hero_mod_vendors",
  },
  {
    href: "/demo/undangan",
    icon: Mail,
    label: "12 Tema Undangan",
    desc: "Edit nama, musik & kirim WA tamu",
    pastelBg: "bg-[#fcd0f8]",
    iconColor: "text-[#323338]",
    trackId: "cta_hero_mod_undangan",
  },
  {
    href: "/demo/angpao",
    icon: Gift,
    label: "Angpao & Honeymoon",
    desc: "Ubah amplop jadi dana bulan madu",
    pastelBg: "bg-[#92c2f4]/40",
    iconColor: "text-[#323338]",
    trackId: "cta_hero_mod_angpao",
  },
];

export function HeroSection({
  hero,
  lowestPriceLabel,
}: {
  hero: HeroContent;
  lowestPriceLabel: string;
}) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loadingModuleHref, setLoadingModuleHref] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const accentPhrases = useMemo<AccentPhrase[]>(() => {
    const primary = (hero.headlineAccent || "Tanpa Drama").trim();
    const candidates: AccentPhrase[] = [
      { text: primary, color: "#6161ff" },
      { text: "Lebih Rapi Berdua", color: "#9d50dd" },
      { text: "Anti Overbudget", color: "#2a5c4e" },
      { text: "Siap Honeymoon", color: "#0073ea" },
    ];
    const seen = new Set<string>();
    return candidates.filter((item) => {
      const key = item.text.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [hero.headlineAccent]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % STORY_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeScene = STORY_SCENES[sceneIdx];

  return (
    <section className="overflow-x-clip bg-white px-4 pt-9 pb-8 sm:px-6 sm:pt-14 sm:pb-12">
      <div className="mx-auto max-w-6xl space-y-10 sm:space-y-12">
        {/* Centered Editorial Hero with Gripping Groom (Left) & Bride (Right) Holding the Headline Stage */}
        <div className="mx-auto max-w-5xl text-center space-y-6">
          {/* Pastel Lavender Hero Pill with Breathing monday.com Status Dots */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full bg-[#f0f3ff] border border-[#dddfeb] px-4 py-1.5 text-xs font-medium text-[#323338]"
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              {[
                { color: "#ff7575", delay: 0 },
                { color: "#fdab3d", delay: 0.35 },
                { color: "#2a5c4e", delay: 0.7 },
              ].map((dot) => (
                <motion.span
                  key={dot.color}
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: dot.color }}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scale: [1, 1.35, 1], opacity: [0.75, 1, 0.75] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                        duration: 2.2,
                        delay: dot.delay,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                  }
                />
              ))}
            </span>
            1× Bayar Seumur Hidup · Untuk 2 Akun Pasangan
          </motion.div>

          {/* Headline Wording Stage — 3-Layer Depth Sandwich (Waving Groom + Bouquet Bride + 2 Inner Gripping Paws) */}
          <div className="pt-[92px] sm:pt-[128px] lg:pt-[156px] px-1.5 sm:px-4">
            <div className="relative mx-auto max-w-3xl">
              {/* LAYER 1 (z-0): Waving Groom Bust (-6°) with Original #6161FF Beskap — Hover glides & leans RIGHT */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 30, x: 8, rotate: -2 }
                }
                animate={{ opacity: 1, y: 0, x: 0, rotate: -6 }}
                transition={{
                  type: "spring",
                  stiffness: 250,
                  damping: 20,
                  delay: 0.28,
                }}
                className="absolute -top-[108px] -left-[10px] sm:-top-[152px] sm:-left-[18px] lg:-top-[184px] lg:-left-[24px] z-0 h-[132px] sm:h-[186px] lg:h-[224px] w-auto select-none"
              >
                <motion.div
                  initial="rest"
                  animate="rest"
                  whileHover={prefersReducedMotion ? undefined : "hover"}
                  className="h-full w-auto cursor-pointer"
                >
                  <motion.div
                    variants={{
                      rest: { x: 0, y: 0, rotate: 0 },
                      hover: { x: 10, y: -3, rotate: 7 },
                    }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    className="h-full w-auto origin-bottom"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mascot/mascot-head-groom.webp?v=8"
                      alt="Maskot pria NikahPlan melambai ceria mengenakan beskap Electric Indigo di sudut kiri atas judul"
                      width={435}
                      height={504}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="block h-full w-auto object-contain"
                    />
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* LAYER 1 (z-0): Bouquet-Holding Hijabi Bride Bust (+6°) with Original #6161FF Kebaya — Hover glides & leans LEFT */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 30, x: -8, rotate: 2 }
                }
                animate={{ opacity: 1, y: 0, x: 0, rotate: 6 }}
                transition={{
                  type: "spring",
                  stiffness: 250,
                  damping: 20,
                  delay: 0.34,
                }}
                className="absolute -top-[102px] -right-[10px] sm:-top-[144px] sm:-right-[18px] lg:-top-[174px] lg:-right-[24px] z-0 h-[120px] sm:h-[168px] lg:h-[203px] w-auto select-none"
              >
                <motion.div
                  initial="rest"
                  animate="rest"
                  whileHover={prefersReducedMotion ? undefined : "hover"}
                  className="h-full w-auto cursor-pointer"
                >
                  <motion.div
                    variants={{
                      rest: { x: 0, y: 0, rotate: 0 },
                      hover: { x: -10, y: -3, rotate: -7 },
                    }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    className="h-full w-auto origin-bottom"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mascot/mascot-head-bride.webp?v=7"
                      alt="Maskot wanita NikahPlan mengangkat buket pengantin dengan senyum bahagia mengenakan kebaya Electric Indigo di sudut kanan atas judul"
                      width={442}
                      height={456}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="block h-full w-auto object-contain"
                    />
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* LAYER 2 (z-10): Solid Pastel Mist Display Wording Frame */}
              <div className="relative z-10 rounded-[22px] sm:rounded-[28px] border-2 border-[#dddfeb] bg-[#f0f3ff] px-5 py-5 sm:px-10 sm:py-7 lg:px-12 lg:py-8 shadow-soft">
                <h1 className="font-display text-[1.95rem] font-semibold leading-[1.2] tracking-[-0.025em] text-[#323338] sm:text-[2.95rem] lg:text-[3.5rem]">
                  <MaskedWordReveal text={hero.headline} />{" "}
                  <RotatingAccentText
                    phrases={accentPhrases}
                    initialDelay={
                      0.04 +
                      hero.headline.trim().split(/\s+/).filter(Boolean).length *
                        0.055
                    }
                  />
                </h1>
              </div>

              {/* LAYER 3 (z-20): 2 Inner Gripping Paws Resting Flush on Top Edge Beside Each Character's Shoulder */}
              {/* Groom Inner Hand (0° flush on top border beside beskap) */}
              <motion.div
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 340,
                  damping: 22,
                  delay: 0.36,
                }}
                className="pointer-events-none absolute -top-[7px] left-[74px] sm:-top-[8px] sm:left-[103px] lg:-top-[10px] lg:left-[124px] z-20 w-[22px] sm:w-[27px] lg:w-[32px] select-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mascot/mascot-paw-grip.webp"
                  alt=""
                  width={123}
                  height={91}
                  loading="eager"
                  decoding="async"
                  className="block h-auto w-full -scale-x-100 object-contain"
                />
              </motion.div>

              {/* Bride Inner Hand (0° flush on top border beside kebaya) */}
              <motion.div
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 340,
                  damping: 22,
                  delay: 0.42,
                }}
                className="pointer-events-none absolute -top-[7px] right-[76px] sm:-top-[8px] sm:right-[104px] lg:-top-[10px] lg:right-[126px] z-20 w-[22px] sm:w-[27px] lg:w-[32px] select-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mascot/mascot-paw-grip.webp"
                  alt=""
                  width={123}
                  height={91}
                  loading="eager"
                  decoding="async"
                  className="block h-auto w-full object-contain"
                />
              </motion.div>
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.24, ease: EASE }}
            className="mx-auto max-w-2xl text-base sm:text-xl font-normal leading-[1.55] tracking-[-0.01em] text-[#535768]"
          >
            Atur budget nikah, jadwal DP vendor, pembagian biaya dua keluarga,{" "}
            <strong className="font-semibold text-[#323338] decoration-[#6161ff]/40 underline decoration-2 underline-offset-4">
              undangan digital 12 tema
            </strong>
            , hingga angpao &amp; dana honeymoon — semua dalam satu ruang kerja
            berdua.
          </motion.p>

          {/* Monogamous Electric Indigo Pill CTA + Outline Indigo Pill */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.32, ease: EASE }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1"
          >
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className="w-full sm:w-auto"
            >
              <DemoLoadingLink
                href="/checkout"
                data-track-btn="cta_hero_checkout"
                data-track-section="hero"
                loadingLabel="Membuka Checkout..."
                trailingIcon={
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                }
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#6161ff] px-8 py-3.5 text-base font-medium text-white shadow-glow hover:bg-[#5555df] transition-colors"
              >
                {hero.primaryCta || "Aktifkan Sekarang"}
              </DemoLoadingLink>
            </motion.div>

            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className="w-full sm:w-auto"
            >
              <DemoLoadingLink
                href="/demo"
                data-track-btn="cta_hero_demo"
                data-track-section="hero"
                loadingLabel="Membuka Demo..."
                leadingIcon={
                  <Play className="h-4 w-4 fill-current transition-transform duration-200 group-hover:scale-110" />
                }
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#6161ff] bg-white px-7 py-3.5 text-base font-medium text-[#6161ff] hover:bg-[#f0f3ff] transition-colors"
              >
                Coba Demo Gratis
              </DemoLoadingLink>
            </motion.div>
          </motion.div>

          {/* Calm Micro Trust Row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.38 }}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-1 text-xs font-light text-[#808080]"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2a5c4e]" />
              Mulai <strong className="font-medium text-[#323338]">{lowestPriceLabel}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#6161ff]" />
              QRIS, VA Bank &amp; GoPay
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2a5c4e]" />
              Garansi 7 Hari Uang Kembali
            </span>
          </motion.div>
        </div>

        {/* Clean Pastel Mist Cushion (#f0f3ff) wrapping Elevated Wedding Work-OS Board + 4 Demo Tiles */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.26, ease: EASE }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="rounded-[24px] bg-[#f0f3ff] p-4 sm:p-7 space-y-6"
        >
            {/* Elevated White Board Card (feature-card-elevated: 24px radius + diffuse blue-tinted shadow) */}
            <div className="overflow-hidden rounded-[24px] border border-[#dddfeb] bg-white shadow-elevated">
              {/* Board Top Bar */}
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#dddfeb] px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-3 w-3 rounded-[3px] shrink-0 transition-colors"
                    style={{ backgroundColor: activeScene.boardAccent }}
                  />
                  <p className="font-display text-sm sm:text-base font-semibold tracking-[-0.015em] text-[#323338] truncate">
                    {activeScene.boardTitle}
                  </p>
                </div>

                {/* Tab Switcher */}
                <div
                  role="tablist"
                  aria-label="Tampilan papan NikahPlan"
                  className="inline-flex items-center gap-1 rounded-full bg-[#edf1fc] p-1 self-start sm:self-auto overflow-x-auto no-scrollbar max-w-full"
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
                        className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${isActive
                          ? "text-white"
                          : "text-[#535768] hover:text-[#323338]"
                          }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="hero-board-tab"
                            transition={{ type: "spring", stiffness: 420, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-[#6161ff]"
                          />
                        )}
                        <span className="relative z-10">{scene.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Auto-Play Scene Progress Line */}
                {!isPaused && !prefersReducedMotion && (
                  <motion.span
                    key={`progress-${activeScene.id}-${sceneIdx}`}
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: SCENE_DURATION_MS / 1000, ease: "linear" }}
                    style={{ backgroundColor: activeScene.boardAccent }}
                    className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left opacity-80"
                  />
                )}
              </div>

              {/* Interactive Board Table Rows with Authentic monday.com Multi-Status Cells */}
              <div className="p-4 sm:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeScene.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="space-y-4"
                  >
                    {/* Column Header (Desktop) */}
                    <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-3 pb-1 text-xs font-light text-[#808080]">
                      <span className="col-span-5">Item Rencana</span>
                      <span className="col-span-2 text-center">Porsi / Info</span>
                      <span className="col-span-3 text-center">Status</span>
                      <span className="col-span-2 text-right">Nominal / Detail</span>
                    </div>

                    {/* Board Rows */}
                    <div className="divide-y divide-[#dddfeb] rounded-[12px] border border-[#dddfeb] overflow-hidden">
                      {activeScene.rows.map((row, rowIdx) => (
                        <motion.div
                          key={row.item}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.28, delay: rowIdx * 0.045, ease: EASE }}
                          className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-3 bg-white px-3.5 py-3 text-sm hover:bg-[#f0f3ff]/45 transition-colors"
                        >
                          <div className="sm:col-span-5 flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-[3px] shrink-0"
                              style={{ backgroundColor: row.statusBg }}
                            />
                            <span className="font-medium text-[#323338] truncate">
                              {row.item}
                            </span>
                          </div>

                          <div className="sm:col-span-2 flex items-center sm:justify-center">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-xs font-medium text-[#323338]"
                              style={{ backgroundColor: row.ownerBg }}
                            >
                              {row.owner}
                            </span>
                          </div>

                          <div className="sm:col-span-3 flex items-center sm:justify-center">
                            <span
                              className="inline-flex w-full sm:w-36 items-center justify-center rounded-[6px] px-3 py-1.5 text-xs font-medium"
                              style={{
                                backgroundColor: row.statusBg,
                                color: row.statusText,
                              }}
                            >
                              {row.statusLabel}
                            </span>
                          </div>

                          <div className="sm:col-span-2 text-left sm:text-right font-semibold tabular-nums text-[#323338] text-xs sm:text-sm">
                            {row.amount}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Board Footer Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <span className="inline-flex items-center gap-2 self-start rounded-full bg-[#dbdbff] px-3.5 py-1 text-xs font-semibold text-[#323338]">
                        {activeScene.summaryPill}
                      </span>

                      <DemoLoadingLink
                        href={activeScene.ctaHref}
                        data-track-btn={activeScene.trackId}
                        data-track-section="hero_story"
                        loadingLabel="Membuka Demo..."
                        trailingIcon={<ArrowUpRight className="h-4 w-4" />}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5034ff] hover:underline"
                      >
                        {activeScene.ctaLabel}
                      </DemoLoadingLink>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* 4 Interactive Demo Module Cards inside the Pastel Mist Band */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                <p className="text-sm font-medium text-[#323338]">
                  Coba langsung modul asli aplikasinya secara gratis{" "}
                  <span className="font-light text-[#535768]">
                    (tanpa daftar &amp; data tidak disimpan ke server)
                  </span>
                </p>
                <DemoLoadingLink
                  href="/demo"
                  data-track-btn="cta_hero_demo_full"
                  data-track-section="hero"
                  loadingLabel="Membuka Demo..."
                  trailingIcon={<ArrowUpRight className="h-4 w-4" />}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5034ff] hover:underline shrink-0"
                >
                  Buka Demo Penuh
                </DemoLoadingLink>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {DEMO_MODULES.map((mod) => {
                  const Icon = mod.icon;
                  const isCardLoading = loadingModuleHref === mod.href;
                  return (
                    <div key={mod.href}>
                      <motion.div
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 400, damping: 26 }}
                        className="h-full"
                      >
                        <Link
                          href={mod.href}
                          prefetch
                          aria-busy={isCardLoading || undefined}
                          onClick={(e) => {
                            if (
                              e.metaKey ||
                              e.ctrlKey ||
                              e.shiftKey ||
                              e.altKey ||
                              e.button !== 0
                            ) {
                              return;
                            }
                            setLoadingModuleHref(mod.href);
                          }}
                          data-track-btn={mod.trackId}
                          data-track-section="hero"
                          className={`group flex h-full flex-col justify-between gap-3 rounded-[16px] border bg-white p-4 transition-colors hover:border-[#6161ff] hover:shadow-card ${
                            isCardLoading
                              ? "border-[#6161ff] pointer-events-none opacity-85 cursor-wait"
                              : "border-[#dddfeb]"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <span
                              className={`flex h-10 w-10 items-center justify-center rounded-full ${mod.pastelBg} ${mod.iconColor}`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            {isCardLoading ? (
                              <Loader2 className="h-4 w-4 animate-spin text-[#6161ff]" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4 text-[#808080] group-hover:text-[#6161ff] transition-colors" />
                            )}
                          </div>
                          <div>
                            <p className="font-display text-sm font-semibold text-[#323338] group-hover:text-[#6161ff] transition-colors">
                              {isCardLoading ? "Membuka modul..." : mod.label}
                            </p>
                            <p className="mt-0.5 text-xs font-light text-[#535768] leading-snug">
                              {mod.desc}
                            </p>
                          </div>
                        </Link>
                      </motion.div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
      </div>
    </section>
  );
}
