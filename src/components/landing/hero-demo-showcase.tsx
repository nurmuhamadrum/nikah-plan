"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Maximize2,
  Monitor,
  Pause,
  Play,
  Smartphone,
  Volume2,
  VolumeX,
} from "lucide-react";
import { DemoLoadingLink } from "./demo-loading-link";

type DeviceView = "desktop" | "mobile";

interface DemoChapter {
  id: string;
  time: number;
  end: number;
  timeLabel: string;
  label: string;
  mobileLabel: string;
  shortDesc: string;
  accent: string;
}

const DEMO_CHAPTERS: DemoChapter[] = [
  {
    id: "dashboard",
    time: 0,
    end: 8,
    timeLabel: "0:00",
    label: "Dashboard Anggaran",
    mobileLabel: "Anggaran",
    shortDesc: "Sisa budget & pembagian dana dua keluarga",
    accent: "#6161ff",
  },
  {
    id: "vendors",
    time: 8,
    end: 16,
    timeLabel: "0:08",
    label: "Vendor & Termin DP",
    mobileLabel: "Vendor DP",
    shortDesc: "Jadwal pembayaran DP vendor anti terlewat",
    accent: "#fdab3d",
  },
  {
    id: "undangan",
    time: 16,
    end: 25,
    timeLabel: "0:16",
    label: "12 Tema Undangan",
    mobileLabel: "12 Tema",
    shortDesc: "Ganti desain undangan digital secara real-time",
    accent: "#9d50dd",
  },
  {
    id: "preview_undangan",
    time: 25,
    end: 36,
    timeLabel: "0:25",
    label: "Preview Live Undangan",
    mobileLabel: "Isi Undangan",
    shortDesc: "Buka undangan live: mempelai, jadwal, amplop & RSVP",
    accent: "#6161ff",
  },
  {
    id: "tabungan",
    time: 36,
    end: 44,
    timeLabel: "0:36",
    label: "Tabungan Bersama",
    mobileLabel: "Tabungan",
    shortDesc: "Target bulanan & proyeksi cashflow DP",
    accent: "#2a5c4e",
  },
  {
    id: "rundown",
    time: 44,
    end: 51,
    timeLabel: "0:44",
    label: "Rundown Acara",
    mobileLabel: "Rundown WA",
    shortDesc: "Jadwal akad & resepsi siap salin ke WhatsApp",
    accent: "#0073ea",
  },
  {
    id: "dokumen_kua",
    time: 51,
    end: 58,
    timeLabel: "0:51",
    label: "Dokumen KUA & Legal",
    mobileLabel: "Berkas KUA",
    shortDesc: "Checklist N1–N4, imunisasi & daftar SIMKAH",
    accent: "#6161ff",
  },
  {
    id: "seserahan",
    time: 58,
    end: 65,
    timeLabel: "0:58",
    label: "Seserahan & Hadiah",
    mobileLabel: "Seserahan",
    shortDesc: "Daftar mahar, nomor box hias & kontrol biaya",
    accent: "#9d50dd",
  },
  {
    id: "checklist",
    time: 65,
    end: 72,
    timeLabel: "1:05",
    label: "Checklist H-12",
    mobileLabel: "Checklist",
    shortDesc: "Master tugas H-12 bulan hingga Hari-H & PIC",
    accent: "#fdab3d",
  },
  {
    id: "angpao",
    time: 72,
    end: 80,
    timeLabel: "1:12",
    label: "Angpao & Honeymoon",
    mobileLabel: "Angpao",
    shortDesc: "Rekap amplop tamu & dompet dana bulan madu",
    accent: "#2a5c4e",
  },
];

const VIDEO_SOURCES: Record<
  DeviceView,
  { src: string; poster: string; aspectClass: string; ariaLabel: string }
> = {
  desktop: {
    src: "/videos/nikahplan-demo-desktop.mp4",
    poster: "/images/hero-app-preview.webp?v=2",
    aspectClass: "aspect-video",
    ariaLabel:
      "Video demo aplikasi NikahPlan versi desktop berdurasi 60 detik menampilkan anggaran, vendor, 12 tema undangan, tabungan bersama, rundown, KUA, seserahan, checklist, dan angpao",
  },
  mobile: {
    src: "/videos/nikahplan-demo-mobile.mp4",
    poster: "/images/hero-app-preview-mobile.webp",
    aspectClass: "aspect-[9/16]",
    ariaLabel:
      "Video demo aplikasi NikahPlan versi mobile berdurasi 60 detik menampilkan navigasi HP dan seluruh fitur persiapan nikah berdua",
  },
};

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function HeroDemoShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [view, setView] = useState<DeviceView>("desktop");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(80);

  // Auto-select matching device preview on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isSmall = window.matchMedia("(max-width: 639px)").matches;
    setView(isSmall ? "mobile" : "desktop");
  }, []);

  // Observe visibility so autoplay pauses when scrolled away (saves CPU/battery)
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Sync playback with visibility, reduced-motion preference, and device switch
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = isMuted;

    if (inView && !userPaused && !prefersReducedMotion) {
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else if (!inView && !video.paused) {
      video.pause();
    }
  }, [inView, userPaused, prefersReducedMotion, view, isMuted]);

  const activeChapter = useMemo(() => {
    return (
      DEMO_CHAPTERS.find(
        (ch) => currentTime >= ch.time && currentTime < ch.end
      ) ?? null
    );
  }, [currentTime]);

  const handleSwitchView = useCallback((nextView: DeviceView) => {
    if (nextView === view) return;
    const resumeTime = videoRef.current?.currentTime ?? 0;
    setView(nextView);
    setUserPaused(false);
    // Restore approximate chapter timestamp after new source loads
    requestAnimationFrame(() => {
      const vid = videoRef.current;
      if (!vid) return;
      const onLoaded = () => {
        if (resumeTime > 0 && resumeTime < 78) {
          try {
            vid.currentTime = resumeTime;
          } catch {
            // ignore seek error before ready
          }
        }
        vid.removeEventListener("loadedmetadata", onLoaded);
      };
      vid.addEventListener("loadedmetadata", onLoaded);
    });
  }, [view]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video.play().catch(() => {});
    } else {
      setUserPaused(true);
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      setUserPaused(false);
      video.play().catch(() => {});
    }
  }, [isMuted]);

  const jumpToChapter = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    setCurrentTime(seconds);
    setUserPaused(false);
    video.play().catch(() => {});
  }, []);

  const handleSeekBar = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const video = videoRef.current;
      if (!video || !duration) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const nextTime = ratio * duration;
      video.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [duration]
  );

  const handleFullscreen = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => {});
    } else {
      const webkitVideo = video as HTMLVideoElement & {
        webkitEnterFullscreen?: () => void;
      };
      webkitVideo.webkitEnterFullscreen?.();
    }
  }, []);

  const media = VIDEO_SOURCES[view];
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Top Bar: Demo Status Badge + Desktop/Mobile Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-medium text-[#323338]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dddfeb] bg-white px-3 py-1 shadow-soft">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2a5c4e] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2a5c4e]" />
            </span>
            Tur Fitur Aplikasi Asli · {formatSeconds(duration)}
          </span>
          {activeChapter && (
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#edf1fc] px-3 py-1 text-xs font-medium text-[#323338]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeChapter.accent }}
              />
              {activeChapter.label}
            </span>
          )}
        </div>

        {/* Segmented Switcher: Versi Desktop | Versi Mobile */}
        <div
          role="tablist"
          aria-label="Pilih tampilan video demo"
          className="mx-auto sm:mx-0 inline-flex items-center rounded-full border border-[#dddfeb] bg-white p-1 shadow-soft"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "desktop"}
            onClick={() => handleSwitchView("desktop")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              view === "desktop"
                ? "bg-[#6161ff] text-white"
                : "text-[#535768] hover:text-[#323338]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "mobile"}
            onClick={() => handleSwitchView("mobile")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              view === "mobile"
                ? "bg-[#6161ff] text-white"
                : "text-[#535768] hover:text-[#323338]"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobile (HP)</span>
          </button>
        </div>
      </div>

      {/* Main Stage: Full-Width 16:9 for Desktop OR Clean 2-Column Split for Mobile View */}
      <div
        className={
          view === "mobile"
            ? "grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
            : "block"
        }
      >
        {/* Video Frame Container */}
        <div
          className={
            view === "mobile"
              ? "md:col-span-5 flex justify-center"
              : "w-full"
          }
        >
          <div
            className={`group relative overflow-hidden rounded-[22px] border border-[#dddfeb] bg-white shadow-elevated ${
              view === "mobile"
                ? "w-full max-w-[360px] md:max-w-[325px] aspect-[9/16]"
                : "w-full aspect-video"
            }`}
          >
            <video
              key={view}
              ref={videoRef}
              src={media.src}
              poster={media.poster}
              aria-label={media.ariaLabel}
              autoPlay={!prefersReducedMotion}
              muted={isMuted}
              loop
              playsInline
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => {
                if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
                  setDuration(e.currentTarget.duration);
                }
              }}
              onClick={togglePlay}
              className="block h-full w-full object-cover cursor-pointer"
            />

            {/* Center Play Button Overlay when paused */}
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Putar video demo NikahPlan"
                className="absolute inset-0 z-10 flex items-center justify-center bg-[#323338]/20 backdrop-blur-[1px] transition-opacity cursor-pointer"
              >
                <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#6161ff] text-white shadow-glow transition-transform hover:scale-105">
                  <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-current ml-1" />
                </span>
              </button>
            )}

            {/* Bottom Interactive Controls Overlay */}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#323338]/85 via-[#323338]/45 to-transparent px-3.5 pt-8 pb-3 text-white">
              {/* Clickable Progress Scrubber */}
              <div
                role="slider"
                tabIndex={0}
                aria-label="Posisi waktu video"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSeekBar(e);
                }}
                className="mb-2.5 flex h-3 w-full cursor-pointer items-center"
              >
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/30">
                  <div
                    className="h-full rounded-full bg-[#6161ff] transition-[width] duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlay();
                    }}
                    aria-label={isPlaying ? "Jeda video" : "Putar video"}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMute();
                    }}
                    aria-label={isMuted ? "Aktifkan suara" : "Bisukan suara"}
                    className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-full transition-colors cursor-pointer ${
                      isMuted
                        ? "bg-[#6161ff] px-3 text-[11px] font-medium text-white shadow-glow hover:bg-[#5555df]"
                        : "w-8 bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5 shrink-0" />
                        <span>Aktifkan Suara</span>
                      </>
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>

                  <span className="text-[11px] font-medium tabular-nums text-white/90">
                    {formatSeconds(currentTime)} / {formatSeconds(duration)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFullscreen();
                  }}
                  aria-label="Layar penuh"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Chapter Jump Panel when viewing Mobile 9:16 video:
            - Compact 2-column grid (3 neat rows) on Mobile (< md) so page stays concise
            - Full 2-column split panel with descriptions on Desktop (>= md) */}
        {view === "mobile" && (
          <div className="md:col-span-7 rounded-[20px] sm:rounded-[22px] border border-[#dddfeb] bg-white p-3.5 sm:p-5 md:p-6 shadow-soft space-y-3 md:space-y-4 text-left">
            {/* Compact Mobile Header (< md) */}
            <div className="flex items-center justify-between gap-2 md:hidden">
              <span className="font-display text-sm font-semibold tracking-[-0.015em] text-[#323338]">
                Lompat ke Fitur
              </span>
              {activeChapter ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf1fc] px-2.5 py-0.5 text-[11px] font-medium text-[#323338]">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: activeChapter.accent }}
                  />
                  {activeChapter.mobileLabel}
                </span>
              ) : (
                <span className="text-[11px] font-normal text-[#808080]">
                  Ketuk bab untuk lompat
                </span>
              )}
            </div>

            {/* Full Editorial Header on Desktop (>= md) */}
            <div className="hidden md:block space-y-1">
              <span className="inline-flex items-center rounded-full bg-[#edf1fc] px-3 py-1 text-[11px] font-semibold text-[#6161ff]">
                Pratinjau HP Android &amp; iPhone (PWA)
              </span>
              <h3 className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#323338]">
                Lompat Langsung ke Fitur yang Ingin Dilihat
              </h3>
              <p className="text-xs sm:text-sm text-[#535768]">
                Klik bab di bawah untuk langsung melihat tampilan asli di layar HP, atau coba sendiri di mode demo gratis.
              </p>
            </div>

            {/* Mobile (< md): Compact 2-column grid (3 tidy rows, thumb-friendly >= 40px) */}
            <div className="grid grid-cols-2 gap-2 md:hidden">
              {DEMO_CHAPTERS.map((ch) => {
                const isActive = activeChapter?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.time)}
                    className={`flex items-center gap-2 rounded-[12px] border px-2.5 py-2.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? "border-[#6161ff] bg-[#6161ff] text-white"
                        : "border-[#dddfeb] bg-white text-[#323338] active:bg-[#f0f3ff]"
                    }`}
                  >
                    <span
                      className={`shrink-0 rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        isActive ? "bg-white/20 text-white" : "text-white"
                      }`}
                      style={isActive ? undefined : { backgroundColor: ch.accent }}
                    >
                      {ch.timeLabel}
                    </span>
                    <span className="truncate text-xs font-medium leading-tight">
                      {ch.mobileLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Desktop (>= md): Full 2-column feature cards with descriptions */}
            <div className="hidden md:grid grid-cols-2 gap-2">
              {DEMO_CHAPTERS.map((ch) => {
                const isActive = activeChapter?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.time)}
                    className={`flex items-start gap-2.5 rounded-[14px] border p-3 text-left transition-colors cursor-pointer ${
                      isActive
                        ? "border-[#6161ff] bg-[#f0f3ff]"
                        : "border-[#dddfeb] bg-white hover:bg-[#f0f3ff]/60"
                    }`}
                  >
                    <span
                      className="mt-0.5 shrink-0 rounded-[6px] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white tabular-nums"
                      style={{ backgroundColor: ch.accent }}
                    >
                      {ch.timeLabel}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-[#323338] leading-snug">
                        {ch.label}
                      </span>
                      <span className="block text-[11px] text-[#535768] leading-snug mt-0.5">
                        {ch.shortDesc}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-0.5 md:pt-1 flex flex-col md:flex-row md:items-center gap-2 md:gap-2.5">
              <DemoLoadingLink
                href="/demo"
                data-track-btn="cta_hero_video_demo_mobile"
                data-track-section="hero"
                loadingLabel="Membuka Demo..."
                trailingIcon={<ArrowUpRight className="h-4 w-4" />}
                className="inline-flex w-full md:w-auto items-center justify-center gap-1.5 rounded-full bg-[#6161ff] px-5 py-2.5 text-xs sm:text-sm font-medium text-white shadow-glow hover:bg-[#5555df] transition-colors"
              >
                Coba Demo Interaktif Sendiri
              </DemoLoadingLink>
              <span className="hidden md:inline text-[11px] text-[#808080]">
                Tanpa daftar · Langsung pakai data contoh
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Chapter Jump Bar + Try Demo CTA (shown in Desktop 16:9 mode) */}
      {view === "desktop" && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5">
            {DEMO_CHAPTERS.map((ch) => {
              const isActive = activeChapter?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(ch.time)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#6161ff] bg-[#6161ff] text-white"
                      : "border-[#dddfeb] bg-white text-[#323338] hover:border-[#6161ff]/60 hover:text-[#6161ff]"
                  }`}
                >
                  <span
                    className={`font-mono text-[10.5px] tabular-nums ${
                      isActive ? "text-white/90" : "text-[#808080]"
                    }`}
                  >
                    {ch.timeLabel}
                  </span>
                  <span>{ch.label}</span>
                </button>
              );
            })}
          </div>

          <DemoLoadingLink
            href="/demo"
            data-track-btn="cta_hero_app_preview"
            data-track-section="hero"
            loadingLabel="Membuka Demo..."
            trailingIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
            className="mx-auto lg:mx-0 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#6161ff] bg-white px-4 py-1.5 text-xs font-semibold text-[#6161ff] hover:bg-[#6161ff] hover:text-white transition-colors whitespace-nowrap"
          >
            Coba Demo Interaktif
          </DemoLoadingLink>
        </div>
      )}
    </div>
  );
}
