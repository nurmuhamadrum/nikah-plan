"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Play,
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

export function HeroSection({
  hero,
  lowestPriceLabel,
}: {
  hero: HeroContent;
  lowestPriceLabel: string;
}) {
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

              {/* LAYER 2 (z-10): Compact Textured Work-OS Display Wording Card */}
              <div className="relative z-10 overflow-hidden rounded-[22px] sm:rounded-[26px] border-2 border-[#dddfeb] bg-gradient-to-b from-white via-[#f0f3ff] to-[#edf1fc] px-5 py-4 sm:px-9 sm:py-5 lg:px-10 lg:py-6 shadow-elevated ring-1 ring-inset ring-white/80">
                {/* Top monday.com tri-color accent hairline */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#6161ff] via-[#9d50dd] to-[#2a5c4e]"
                />
                {/* Subtle Work OS dot-grid texture */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(97, 97, 255, 0.14) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
                {/* Soft pastel ambient corner glows */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[#dbdbff]/60 blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-[#fcd0f8]/40 blur-2xl"
                />

                <h1 className="relative z-10 font-display text-[1.6rem] font-semibold leading-[1.2] tracking-[-0.025em] text-[#323338] sm:text-[2.3rem] lg:text-[2.7rem]">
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

        {/* Clean Pastel Mist Cushion (#f0f3ff) wrapping SaaS App Preview Image */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.26, ease: EASE }}
          className="rounded-[24px] bg-[#f0f3ff] p-4 sm:p-7"
        >
          {/* Elevated SaaS App Preview Image (mobile view on <640px, desktop view on >=640px) */}
          <DemoLoadingLink
            href="/demo"
            data-track-btn="cta_hero_app_preview"
            data-track-section="hero"
            loadingStyle="overlay"
            loadingLabel="Membuka Demo Interaktif..."
            className="group relative mx-auto block max-w-[360px] sm:max-w-none overflow-hidden rounded-[24px] border border-[#dddfeb] bg-white shadow-elevated transition-shadow hover:shadow-lift"
          >
            <picture className="block w-full">
              <source
                media="(min-width: 640px)"
                srcSet="/images/hero-app-preview.webp?v=2"
                width={1920}
                height={1185}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-app-preview-mobile.webp"
                alt="Pratinjau aplikasi NikahPlan: dashboard anggaran pernikahan Dimas & Nadya, menu Complete Couple Pass (Tabungan Bersama, Rundown, KUA, Seserahan, Timeline), pembagian biaya keluarga, dan status termin"
                width={780}
                height={1400}
                loading="eager"
                decoding="async"
                className="block h-auto w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.01]"
              />
            </picture>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24 bg-gradient-to-t from-white/95 via-white/55 to-transparent"
            />
            <span className="pointer-events-none absolute bottom-16 sm:bottom-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-[#dddfeb] bg-white/95 px-4 py-1.5 text-xs font-medium text-[#323338] shadow-soft backdrop-blur-sm transition-colors group-hover:border-[#6161ff] group-hover:text-[#6161ff] whitespace-nowrap">
              <Play className="h-3 w-3 fill-current text-[#6161ff]" />
              Klik untuk Coba Demo Interaktif
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </DemoLoadingLink>
        </motion.div>
      </div>
    </section>
  );
}
