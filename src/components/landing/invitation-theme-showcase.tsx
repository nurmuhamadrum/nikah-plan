"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  MailOpen,
  Maximize2,
  Sparkles,
  X,
} from "lucide-react";
import type {
  InvitationRsvp,
  InvitationTheme,
  WeddingInvitation,
} from "@/types/database";
import {
  DEFAULT_CLOSING_MESSAGE,
  DEFAULT_OPENING_QUOTE,
  DEFAULT_QUOTE_SOURCE,
  INVITATION_THEMES,
  INVITATION_THEME_LIST,
  type InvitationThemeConfig,
} from "@/lib/invitation-themes";
import { DEMO_WORKSPACE_ID } from "@/lib/demo-workspace";
import { DemoLoadingLink } from "./demo-loading-link";
import { MascotFigure } from "./mascot-figure";
import { BotanicalCorner } from "@/components/brand/botanical-accent";
import { InvitationRenderer } from "@/components/invitations/invitation-renderer";
import {
  AuraMeshBackdrop,
  BohoSunDivider,
  JavaneseGunungan,
  KawungPatternBackdrop,
  PolaroidWashiTape,
  RoyalCornerOrnaments,
  SakuraBranch,
  StarlightGlow,
} from "@/components/invitations/theme-ornaments";

interface ThemeCategory {
  id: "genz" | "editorial" | "heritage";
  label: string;
  shortLabel: string;
  themeIds: InvitationTheme[];
}

const THEME_CATEGORIES: ThemeCategory[] = [
  {
    id: "genz",
    label: "Gen-Z & Kekinian",
    shortLabel: "Gen-Z",
    themeIds: [
      "NEWSPAPER_ZINE",
      "AURA_GLASS",
      "CINEMA_TICKET",
      "MATCHA_MINIMAL",
    ],
  },
  {
    id: "editorial",
    label: "Editorial & Estetik",
    shortLabel: "Editorial",
    themeIds: [
      "MINIMAL_EDITORIAL",
      "POLAROID_SCRAPBOOK",
      "BOTANICAL_SAGE",
      "WARM_TERRACOTTA",
    ],
  },
  {
    id: "heritage",
    label: "Adat & Elegan",
    shortLabel: "Adat & Elegan",
    themeIds: [
      "JAVANESE_HERITAGE",
      "SAKURA_BLUSH",
      "CLASSIC_GOLD",
      "MIDNIGHT_GARDEN",
    ],
  },
];

const SAMPLE_TIMESTAMP = "2026-01-01T00:00:00.000Z";
const SAMPLE_WEDDING_DATE = "2026-10-18";

function buildLandingSampleInvitation(
  theme: InvitationTheme
): WeddingInvitation {
  return {
    id: "landing-preview-inv",
    workspace_id: DEMO_WORKSPACE_ID,
    slug: "dimas-dan-nadya",
    is_published: false,
    theme,
    groom_name: "Dimas",
    groom_full_name: "Dimas Pratama, S.Kom",
    groom_parents: "Putra pertama Bpk. Hendra Wijaya & Ibu Lestari",
    groom_instagram: "dimaspratama",
    bride_name: "Nadya",
    bride_full_name: "Nadya Larasati, S.E",
    bride_parents: "Putri kedua Bpk. Agus Santoso & Ibu Dewi Kartika",
    bride_instagram: "nadyalarasati",
    opening_quote: DEFAULT_OPENING_QUOTE,
    quote_source: DEFAULT_QUOTE_SOURCE,
    cover_photo_url: null,
    akad_date: SAMPLE_WEDDING_DATE,
    akad_time: "08:00 – 10:00 WIB",
    akad_venue: "Pendopo Taman Sari, Jakarta Selatan",
    akad_address: "Jl. Kemang Raya No. 48, Jakarta Selatan",
    akad_maps_url: "https://maps.google.com/?q=Kemang+Jakarta+Selatan",
    resepsi_date: SAMPLE_WEDDING_DATE,
    resepsi_time: "11:00 – 14:00 WIB",
    resepsi_venue: "Pendopo Taman Sari, Jakarta Selatan",
    resepsi_address: "Jl. Kemang Raya No. 48, Jakarta Selatan",
    resepsi_maps_url: "https://maps.google.com/?q=Kemang+Jakarta+Selatan",
    love_stories: [
      {
        year: "2022",
        title: "Pertama Bertemu di Kedai Kopi",
        description:
          "Berawal dari antrean kopi pagi sebelum berangkat kerja, lalu berlanjut jadi obrolan panjang tiap akhir pekan.",
      },
      {
        year: "2025",
        title: "Lamaran Hangat Bersama Keluarga",
        description:
          "Dua keluarga bertemu untuk pertama kalinya dan menyepakati langkah menuju hari bahagia kami.",
      },
    ],
    gift_accounts: [
      {
        bank: "BCA",
        accountNumber: "1234567890",
        accountHolder: "Dimas Pratama",
      },
      {
        bank: "Mandiri",
        accountNumber: "9876543210",
        accountHolder: "Nadya Larasati",
      },
    ],
    gift_address: "Jl. Kemang Timur No. 12, Jakarta Selatan",
    gallery_urls: [],
    show_rsvp: true,
    show_gift: true,
    closing_message: DEFAULT_CLOSING_MESSAGE,
    music_preset: "ROMANTIC_PIANO",
    music_url: null,
    created_at: SAMPLE_TIMESTAMP,
    updated_at: SAMPLE_TIMESTAMP,
  };
}

const LANDING_SAMPLE_RSVPS: InvitationRsvp[] = [
  {
    id: "landing-rsvp-1",
    invitation_id: "landing-preview-inv",
    workspace_id: DEMO_WORKSPACE_ID,
    guest_name: "Rizky & Dinda",
    attendance: "HADIR",
    guest_count: 2,
    message:
      "MasyaAllah lancar sampai hari H ya Dimas & Nadya! Ditunggu banget!",
    created_at: SAMPLE_TIMESTAMP,
  },
  {
    id: "landing-rsvp-2",
    invitation_id: "landing-preview-inv",
    workspace_id: DEMO_WORKSPACE_ID,
    guest_name: "Aulia Rahma",
    attendance: "HADIR",
    guest_count: 1,
    message:
      "Gemes banget undangannya! Semoga sakinah mawaddah warahmah 🤍",
    created_at: SAMPLE_TIMESTAMP,
  },
];

function getCategoryForTheme(themeId: InvitationTheme): ThemeCategory["id"] {
  const found = THEME_CATEGORIES.find((cat) => cat.themeIds.includes(themeId));
  return found?.id ?? "genz";
}

function getMiniCoupleFontClass(theme: InvitationThemeConfig): string {
  const layout = theme.layoutStyle;
  if (layout === "newspaper") {
    return "font-display font-black uppercase tracking-tight text-lg leading-[1.05]";
  }
  if (layout === "editorial" || layout === "cinema" || layout === "matcha") {
    return "font-display font-bold tracking-tight text-lg leading-[1.12]";
  }
  if (layout === "royal") {
    return "font-display font-semibold tracking-wide text-lg leading-[1.15]";
  }
  return "font-script text-[24px] leading-[1.18]";
}

function MiniCardOrnaments({ theme }: { theme: InvitationThemeConfig }) {
  const layout = theme.layoutStyle;
  if (layout === "aura") return <AuraMeshBackdrop className="opacity-70" />;
  if (layout === "javanese") {
    return (
      <>
        <KawungPatternBackdrop className="opacity-50" />
        <JavaneseGunungan className="mx-auto h-7 w-7 shrink-0 text-[#C69C4D]/85" />
      </>
    );
  }
  if (layout === "royal") {
    return <RoyalCornerOrnaments className="inset-2 scale-90" />;
  }
  if (layout === "floral") {
    return (
      <SakuraBranch className="absolute -top-2 -right-3 w-20 opacity-80" />
    );
  }
  if (layout === "starlight") return <StarlightGlow className="opacity-90" />;
  if (layout === "botanical") {
    return (
      <>
        <BotanicalCorner className="pointer-events-none absolute -top-2 -left-2 w-16 text-white/20" />
        <BotanicalCorner className="pointer-events-none absolute -bottom-2 -right-2 w-16 rotate-180 text-white/20" />
      </>
    );
  }
  if (layout === "cinema") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-lg border border-dashed border-white/20"
      />
    );
  }
  if (layout === "polaroid") {
    return (
      <PolaroidWashiTape className="absolute top-2 left-1/2 -translate-x-1/2 -rotate-2 h-3.5 w-14 opacity-80" />
    );
  }
  return null;
}

function MobileMiniCover({ theme }: { theme: InvitationThemeConfig }) {
  const layout = theme.layoutStyle;
  const coupleFont = getMiniCoupleFontClass(theme);

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3.5 py-3.5 text-center ${theme.coverBg} ${theme.coverText}`}
    >
      <MiniCardOrnaments theme={theme} />

      <p
        className={`relative z-10 uppercase tracking-[0.18em] font-semibold text-[8px] line-clamp-1 ${theme.coverSubText}`}
      >
        {theme.coverEyebrow}
      </p>

      <div className="relative z-10 my-auto py-1 space-y-1 w-full">
        {layout === "polaroid" ? (
          <div className="mx-auto max-w-[155px] -rotate-1 border border-black/10 bg-[#FFFDF9] px-2.5 py-1.5 text-[#2E2620] shadow-md">
            <p className={coupleFont}>Dimas &amp; Nadya</p>
            <p className="mt-0.5 text-[8.5px] font-medium uppercase tracking-wider text-[#7B6D60]">
              18 · 10 · 2026
            </p>
          </div>
        ) : (
          <>
            <p className={coupleFont}>
              Dimas <span className="opacity-75">&amp;</span> Nadya
            </p>
            {layout === "boho" && (
              <BohoSunDivider className="h-3.5 w-20 text-[#FAE9DF]/80" />
            )}
            <p className={`text-[9.5px] font-medium ${theme.coverSubText}`}>
              Sabtu, 18 Oktober 2026
            </p>
          </>
        )}
      </div>

      <div className="relative z-10 w-full flex items-center justify-between gap-2 pt-1">
        {theme.isNew ? (
          <span className="rounded-full bg-[#dbdbff] px-2 py-0.5 text-[9px] font-semibold text-[#323338]">
            Baru
          </span>
        ) : (
          <span className="text-[9px] font-medium opacity-80 truncate">
            {theme.styleLabel}
          </span>
        )}
        <div className="ml-auto flex -space-x-1 shrink-0">
          {theme.swatches.map((hex) => (
            <span
              key={hex}
              className="h-3.5 w-3.5 rounded-full border border-white/90 shadow-sm"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function InvitationThemeShowcase() {
  const [activeCategoryId, setActiveCategoryId] =
    useState<ThemeCategory["id"]>("genz");
  const [activeThemeId, setActiveThemeId] =
    useState<InvitationTheme>("NEWSPAPER_ZINE");
  const [phoneOpened, setPhoneOpened] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalOpened, setModalOpened] = useState(false);

  const phoneScrollRef = useRef<HTMLDivElement | null>(null);
  const modalScrollRef = useRef<HTMLDivElement | null>(null);

  const activeCategory =
    THEME_CATEGORIES.find((cat) => cat.id === activeCategoryId) ??
    THEME_CATEGORIES[0];

  const categoryThemes = activeCategory.themeIds.map(
    (id) => INVITATION_THEMES[id]
  );

  const activeTheme =
    INVITATION_THEMES[activeThemeId] ?? INVITATION_THEMES.NEWSPAPER_ZINE;

  const activeGlobalIdx = INVITATION_THEME_LIST.findIndex(
    (t) => t.id === activeTheme.id
  );

  const sampleInvitation = useMemo(
    () => buildLandingSampleInvitation(activeTheme.id),
    [activeTheme.id]
  );

  // Reset scroll di dalam phone mockup saat ganti tema atau toggle Sampul <-> Isi
  useEffect(() => {
    if (phoneScrollRef.current) {
      phoneScrollRef.current.scrollTop = 0;
    }
  }, [phoneOpened, activeTheme.id]);

  // Reset scroll di dalam modal saat ganti tema atau toggle Sampul <-> Isi
  useEffect(() => {
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }
  }, [modalOpened, activeTheme.id, modalOpen]);

  // Kunci scroll halaman & dukung tombol Escape saat modal pratinjau penuh terbuka
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen]);

  const handleSelectCategory = (catId: ThemeCategory["id"]) => {
    setActiveCategoryId(catId);
    const nextCat = THEME_CATEGORIES.find((c) => c.id === catId);
    if (nextCat && !nextCat.themeIds.includes(activeThemeId)) {
      setActiveThemeId(nextCat.themeIds[0]);
      setPhoneOpened(false);
    }
  };

  const handleSelectTheme = (themeId: InvitationTheme) => {
    setActiveThemeId(themeId);
    setPhoneOpened(false);
    const catId = getCategoryForTheme(themeId);
    if (catId !== activeCategoryId) {
      setActiveCategoryId(catId);
    }
  };

  const handleStepTheme = (delta: -1 | 1) => {
    const total = INVITATION_THEME_LIST.length;
    const nextIdx = (activeGlobalIdx + delta + total) % total;
    handleSelectTheme(INVITATION_THEME_LIST[nextIdx].id);
    setModalOpened(false);
  };

  const handleOpenModalForTheme = (
    themeId: InvitationTheme,
    startOpened = false
  ) => {
    handleSelectTheme(themeId);
    setModalOpened(startOpened);
    setModalOpen(true);
  };

  return (
    <section id="tema" className="scroll-mt-20 mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div
        data-gsap="reveal"
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dbdbff] px-3.5 py-1 text-xs font-medium text-[#323338]">
            <Sparkles className="h-3.5 w-3.5 text-[#6161ff]" />
            12 Desain Siap Pakai (Termasuk 4 Tema Anak Muda Baru)
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.25] tracking-[-0.02em] text-[#323338]">
            Pilih Tema Undangan Digital Favorit Kalian
          </h2>
          <p className="text-sm sm:text-base font-normal text-[#535768]">
            Klik <strong className="font-semibold text-[#323338]">Buka Undangan</strong> untuk
            langsung mencoba undangan interaktifnya di sini, tanpa harus pindah
            halaman.
          </p>
        </div>

        <DemoLoadingLink
          href="/demo/undangan"
          data-track-btn="cta_open_studio_demo"
          data-track-section="tema_undangan"
          loadingLabel="Membuka Studio..."
          trailingIcon={<ArrowUpRight className="h-4 w-4" />}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5034ff] hover:underline shrink-0"
        >
          Edit &amp; Kustomisasi di Studio Demo
        </DemoLoadingLink>
      </div>

      {/* Category Filter Tabs (shared across Desktop & Mobile) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Kategori tema undangan"
          className="inline-flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-[#dddfeb] bg-[#f0f3ff] p-1 max-w-full"
        >
          {THEME_CATEGORIES.map((cat) => {
            const isSelected = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectCategory(cat.id)}
                data-track-btn={`filter_theme_${cat.id}`}
                data-track-section="tema_undangan"
                className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isSelected
                    ? "text-white"
                    : "text-[#535768] hover:text-[#323338]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="theme-category-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#6161ff]"
                  />
                )}
                <span className="relative z-10 sm:hidden">{cat.shortLabel}</span>
                <span className="relative z-10 hidden sm:inline">{cat.label}</span>
                <span
                  className={`relative z-10 ml-1.5 text-[10px] ${
                    isSelected ? "text-white/80" : "text-[#808080]"
                  }`}
                >
                  ({cat.themeIds.length})
                </span>
              </button>
            );
          })}
        </div>

        <p className="hidden md:block text-xs font-light text-[#808080]">
          Klik &ldquo;Buka Undangan&rdquo; di layar HP untuk scroll isi lengkap
          undangan
        </p>
      </div>

      {/* DESKTOP VIEW (md+): Interactive 2-Column Split Stage with Bride Head-Peek Mascot on Top Edge */}
      <div className="hidden md:block relative">
        <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-end pr-8">
          <MascotFigure
            src="/images/mascot/mascot-bride-peek-wow.webp"
            alt="Maskot wanita NikahPlan mengintip kagum melihat 12 tema undangan digital"
            width={508}
            height={570}
            float={false}
            dropShadow={false}
            speech="Wah, 12 temanya cantik semua!"
            speechAlign="right"
            imageClassName="w-[122px] lg:w-[140px]"
          />
        </div>
        <div className="grid md:grid-cols-12 gap-6 rounded-[24px] border border-[#dddfeb] bg-white p-6 lg:p-7 shadow-elevated items-stretch">
        {/* Left Column: 4 Curated Theme Selector Cards (2x2) + Actions */}
        <div className="md:col-span-7 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-2 gap-3.5">
            {categoryThemes.map((theme) => {
              const isSelected = theme.id === activeTheme.id;
              return (
                <motion.button
                  key={theme.id}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  onClick={() => handleSelectTheme(theme.id)}
                  data-track-btn={`preview_theme_${theme.id.toLowerCase()}`}
                  data-track-section="tema_undangan"
                  data-track-label={`Preview: ${theme.name}`}
                  className={`group relative flex flex-col justify-between rounded-[16px] border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[#6161ff] bg-[#f0f3ff] ring-1 ring-[#6161ff]/20"
                      : "border-[#dddfeb] bg-white hover:border-[#6161ff]/50 hover:bg-[#f0f3ff]/40"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center -space-x-1">
                        {theme.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-5 w-5 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {theme.isNew && (
                          <span className="rounded-full bg-[#dbdbff] px-2.5 py-0.5 text-[10px] font-semibold text-[#323338]">
                            Baru
                          </span>
                        )}
                        {isSelected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#6161ff] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <p
                        className={`font-display text-sm font-semibold transition-colors ${
                          isSelected
                            ? "text-[#6161ff]"
                            : "text-[#323338] group-hover:text-[#6161ff]"
                        }`}
                      >
                        {theme.name}
                      </p>
                      <p className="text-[11px] font-normal text-[#808080] mt-0.5">
                        {theme.styleLabel}
                      </p>
                    </div>

                    <p className="text-xs font-light leading-relaxed text-[#535768] line-clamp-2">
                      {theme.tagline}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Selected Theme Detail & In-Page Open + Studio Demo Action Bar */}
          <div className="flex flex-col gap-3 rounded-[16px] bg-[#f0f3ff] border border-[#dddfeb] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6161ff]">
                  Tema Terpilih
                </p>
                <p className="font-display text-sm font-semibold text-[#323338] truncate">
                  {activeTheme.name}{" "}
                  <span className="font-sans text-xs font-normal text-[#535768]">
                    · {activeTheme.styleLabel}
                  </span>
                </p>
              </div>
              <span className="hidden lg:inline-flex items-center rounded-full bg-white border border-[#dddfeb] px-3 py-1 text-[11px] font-medium text-[#535768] shrink-0">
                Interaktif · Bisa di-scroll
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleOpenModalForTheme(activeTheme.id, true)}
                data-track-btn={`open_invitation_${activeTheme.id.toLowerCase()}`}
                data-track-section="tema_undangan"
                data-track-label={`Buka Langsung: ${activeTheme.name}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#6161ff] px-5 py-2.5 text-sm font-medium text-white shadow-glow hover:bg-[#5555df] transition-colors whitespace-nowrap"
              >
                <MailOpen className="h-4 w-4" />
                Buka Undangan di Sini
              </button>
              <DemoLoadingLink
                href={`/demo/undangan?theme=${activeTheme.id}`}
                data-track-btn={`cta_theme_${activeTheme.id.toLowerCase()}`}
                data-track-section="tema_undangan"
                data-track-label={`Edit Demo: ${activeTheme.name}`}
                loadingLabel="Membuka Studio..."
                trailingIcon={<ArrowUpRight className="h-4 w-4" />}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#6161ff] bg-white px-5 py-2.5 text-sm font-medium text-[#6161ff] hover:bg-[#edf1fc] transition-colors whitespace-nowrap shrink-0"
              >
                Edit di Studio
              </DemoLoadingLink>
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Embedded Invitation Phone Mockup (pastel-mist #f0f3ff) */}
        <div className="md:col-span-5 flex flex-col items-center justify-between gap-3.5 rounded-[20px] bg-[#f0f3ff] border border-[#dddfeb] px-4 py-4">
          {/* Quick Toggle Bar: Sampul <-> Isi + Layar Penuh */}
          <div className="flex w-full max-w-[308px] items-center justify-between gap-2">
            <div className="grid flex-1 grid-cols-2 gap-1 rounded-full bg-white p-1 border border-[#dddfeb]">
              <button
                type="button"
                onClick={() => setPhoneOpened(false)}
                className={`relative inline-flex items-center justify-center gap-1 rounded-full py-1 text-[11px] font-medium transition-colors ${
                  !phoneOpened
                    ? "text-white"
                    : "text-[#535768] hover:text-[#323338]"
                }`}
              >
                {!phoneOpened && (
                  <motion.span
                    layoutId="phone-toggle-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#6161ff]"
                  />
                )}
                <MailOpen className="relative z-10 h-3 w-3" />
                <span className="relative z-10">Sampul</span>
              </button>
              <button
                type="button"
                onClick={() => setPhoneOpened(true)}
                className={`relative inline-flex items-center justify-center gap-1 rounded-full py-1 text-[11px] font-medium transition-colors ${
                  phoneOpened
                    ? "text-white"
                    : "text-[#535768] hover:text-[#323338]"
                }`}
              >
                {phoneOpened && (
                  <motion.span
                    layoutId="phone-toggle-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#6161ff]"
                  />
                )}
                <Eye className="relative z-10 h-3 w-3" />
                <span className="relative z-10">Isi Undangan</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                handleOpenModalForTheme(activeTheme.id, phoneOpened)
              }
              title="Perbesar pratinjau undangan"
              aria-label="Perbesar pratinjau undangan"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#dddfeb] bg-white text-[#323338] hover:border-[#6161ff] hover:text-[#6161ff] transition-colors shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Live Smartphone Frame */}
          <div className="relative w-full max-w-[308px] rounded-[2.4rem] border-[7px] border-[#323338] bg-[#323338] shadow-lift overflow-hidden">
            {/* Top Status Bar & Dynamic Island */}
            <div className="relative z-30 flex items-center justify-between bg-[#323338] px-4 pt-1.5 pb-1 text-[9.5px] font-medium text-white/85 select-none">
              <span>09:41</span>
              <span className="h-3.5 w-20 rounded-full bg-black/75 ring-1 ring-white/15" />
              <span>5G</span>
            </div>

            {/* Real Embedded InvitationRenderer */}
            <div className="relative overflow-hidden rounded-b-[1.95rem] bg-white">
              <div
                ref={phoneScrollRef}
                data-lenis-prevent
                className={`relative h-[472px] w-full ${
                  phoneOpened ? "overflow-y-auto" : "overflow-hidden"
                }`}
              >
                {!modalOpen && (
                  <InvitationRenderer
                    key={`desktop-${activeTheme.id}`}
                    invitation={sampleInvitation}
                    initialRsvps={LANDING_SAMPLE_RSVPS}
                    guestNameParam="Budi Santoso & Keluarga"
                    mode="embedded"
                    controlledOpened={phoneOpened}
                    onToggleOpened={setPhoneOpened}
                  />
                )}
              </div>

              {/* Bottom Home Indicator */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-1.5 z-30 flex justify-center"
              >
                <span className="h-1 w-24 rounded-full bg-black/25 backdrop-blur-sm" />
              </div>
            </div>
          </div>

          {/* Prev / Next button-icon-circular (monday.com DESIGN.md) */}
          <div className="flex w-full max-w-[308px] items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleStepTheme(-1)}
              aria-label="Tema sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#323338]/25 bg-white text-[#333333] hover:border-[#6161ff] hover:text-[#6161ff] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-center min-w-0">
              <p className="text-xs font-semibold text-[#323338] truncate">
                {activeTheme.name}
              </p>
              <p className="text-[11px] font-light text-[#808080] tabular-nums">
                Desain {activeGlobalIdx + 1} dari {INVITATION_THEME_LIST.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleStepTheme(1)}
              aria-label="Tema berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#323338]/25 bg-white text-[#333333] hover:border-[#6161ff] hover:text-[#6161ff] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      </div>

      {/* MOBILE VIEW (< md): Compact Horizontal Snap-Carousel — Opens Full Invitation Directly In-Page */}
      <div className="md:hidden space-y-2.5">
        <div className="flex items-end justify-between gap-2">
          <p className="text-xs font-light text-[#808080]">
            Geser &amp; tap tema untuk langsung membuka undangannya di sini &rarr;
          </p>
          <MascotFigure
            src="/images/mascot/mascot-bride-peek-wow.webp"
            alt="Maskot wanita NikahPlan mengintip kagum melihat 12 tema undangan digital"
            width={508}
            height={570}
            float={false}
            dropShadow={false}
            imageClassName="w-[86px] shrink-0 -mb-2"
          />
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3 -mx-4 px-4 pb-2">
          {categoryThemes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => handleOpenModalForTheme(theme.id, false)}
              data-track-btn={`open_invitation_${theme.id.toLowerCase()}`}
              data-track-section="tema_undangan"
              data-track-label={`Buka Mobile: ${theme.name}`}
              className="group relative flex w-[212px] shrink-0 snap-start flex-col justify-between rounded-[16px] border border-[#dddfeb] bg-white p-2.5 text-left shadow-soft transition-colors active:border-[#6161ff]"
            >
              <div className="w-full">
                {/* Mini Invitation Cover Thumbnail */}
                <div className="mb-2.5 h-36 w-full overflow-hidden rounded-[12px] isolate ring-1 ring-inset ring-black/[0.06]">
                  <MobileMiniCover theme={theme} />
                </div>

                <div className="px-1">
                  <p className="font-display text-sm font-semibold text-[#323338] truncate">
                    {theme.name}
                  </p>
                  <p className="text-[11px] font-light text-[#535768] mt-0.5 line-clamp-1">
                    {theme.tagline}
                  </p>
                </div>
              </div>

              <span className="mt-2.5 px-1 inline-flex items-center gap-1 text-xs font-medium text-[#6161ff]">
                <MailOpen className="h-3.5 w-3.5" />
                Buka undangan
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* FULL INTERACTIVE INVITATION PREVIEW MODAL (Portal ke document.body — surface-ink #323338 + Motion spring) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {modalOpen && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`Pratinjau Undangan ${activeTheme.name}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#323338]/75 backdrop-blur-sm p-0 sm:p-4"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setModalOpen(false);
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="relative flex h-full w-full sm:h-[90vh] sm:max-h-[820px] sm:max-w-[440px] flex-col overflow-hidden bg-[#323338] sm:rounded-[24px] sm:border sm:border-white/15 shadow-lift"
                >
              {/* Sticky Preview Modal Top Bar (Surface Ink #323338) */}
              <div className="flex items-center justify-between gap-2 bg-[#323338] px-3.5 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 text-white border-b border-white/10 shrink-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleStepTheme(-1)}
                    aria-label="Tema sebelumnya"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors shrink-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="min-w-0 px-1">
                    <p className="text-xs font-semibold leading-tight truncate">
                      {activeTheme.name}
                    </p>
                    <p className="text-[10px] text-[#dbdbff] truncate">
                      {activeTheme.styleLabel} · {activeGlobalIdx + 1}/
                      {INVITATION_THEME_LIST.length}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStepTheme(1)}
                    aria-label="Tema berikutnya"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors shrink-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <DemoLoadingLink
                    href={`/demo/undangan?theme=${activeTheme.id}`}
                    data-track-btn={`cta_theme_modal_${activeTheme.id.toLowerCase()}`}
                    data-track-section="tema_undangan"
                    loadingLabel="Membuka..."
                    spinnerClassName="h-3 w-3"
                    trailingIcon={<ArrowUpRight className="h-3 w-3" />}
                    className="inline-flex items-center gap-1 rounded-full bg-[#6161ff] px-3.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#5555df] transition-colors"
                  >
                    Edit
                  </DemoLoadingLink>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    aria-label="Tutup pratinjau undangan"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Real Embedded Invitation Viewport */}
              <div
                ref={modalScrollRef}
                data-lenis-prevent
                className={`relative min-h-0 flex-1 bg-white ${
                  modalOpened ? "overflow-y-auto" : "overflow-hidden"
                }`}
              >
                <InvitationRenderer
                  key={`modal-${activeTheme.id}`}
                  invitation={sampleInvitation}
                  initialRsvps={LANDING_SAMPLE_RSVPS}
                  guestNameParam="Budi Santoso & Keluarga"
                  mode="embedded"
                  controlledOpened={modalOpened}
                  onToggleOpened={setModalOpened}
                />
              </div>

              {/* Compact Footer Bar inside Modal: Toggle Sampul/Isi */}
              <div className="flex items-center justify-between gap-2 bg-[#323338] px-3.5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-white border-t border-white/10 shrink-0">
                <div className="inline-flex items-center gap-1 rounded-full bg-white/10 p-0.5">
                  <button
                    type="button"
                    onClick={() => setModalOpened(false)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      !modalOpened
                        ? "bg-[#6161ff] text-white"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    Sampul
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpened(true)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      modalOpened
                        ? "bg-[#6161ff] text-white"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    Isi Undangan
                  </button>
                </div>
                <DemoLoadingLink
                  href="/checkout?plan=COMPLETE_PASS"
                  data-track-btn="cta_modal_checkout"
                  data-track-section="tema_undangan"
                  loadingLabel="Membuka..."
                  spinnerClassName="h-3 w-3"
                  trailingIcon={<ArrowUpRight className="h-3 w-3" />}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#dbdbff] hover:underline"
                >
                  Pakai tema ini
                </DemoLoadingLink>
              </div>
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
