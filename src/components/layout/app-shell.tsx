"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
  Home,
  ReceiptText,
  Gift,
  BookOpen,
  Mail,
  User,
  Headphones,
  Sparkles,
  RotateCcw,
  ArrowUpRight,
  ArrowLeft,
  PiggyBank,
  Clock,
  FileCheck2,
  PackageOpen,
  ListChecks,
  LayoutGrid,
  Lock,
  X,
  ChevronRight,
} from "lucide-react";
import type { PlanType } from "@/types/database";
import { cn } from "@/lib/utils";
import { APP_VERSION_LABEL } from "@/lib/app-version";
import { DEMO_WORKSPACE_ID, resetDemoSession } from "@/lib/demo-workspace";
import { NikahPlanLogo } from "@/components/brand/logo";
import { InstallPromptBanner } from "@/components/pwa/install-prompt-banner";
import { SupportFeedbackDialog } from "@/components/support/support-feedback-dialog";
import { QuickAddFab } from "@/components/layout/quick-add-fab";
import { useToast } from "@/components/providers/toast-provider";

interface NavItem {
  href: string;
  label: string;
  shortDesc?: string;
  icon: typeof Home;
  completeOnly?: boolean;
}

const CORE_DESKTOP_NAV: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/angpao", label: "Angpao", icon: Gift },
  { href: "/panduan", label: "Panduan", icon: BookOpen },
  { href: "/settings", label: "Profil", icon: User },
];

const COMPLETE_DESKTOP_NAV: NavItem[] = [
  {
    href: "/undangan",
    label: "Undangan",
    shortDesc: "12 tema + RSVP",
    icon: Mail,
    completeOnly: true,
  },
  {
    href: "/tabungan",
    label: "Tabungan Bersama",
    shortDesc: "Target & setoran",
    icon: PiggyBank,
    completeOnly: true,
  },
  {
    href: "/rundown",
    label: "Rundown Acara",
    shortDesc: "Jadwal akad & resepsi",
    icon: Clock,
    completeOnly: true,
  },
  {
    href: "/dokumen-kua",
    label: "Dokumen KUA & Legal",
    shortDesc: "N1-N4 & syarat KUA",
    icon: FileCheck2,
    completeOnly: true,
  },
  {
    href: "/seserahan",
    label: "Seserahan & Hadiah",
    shortDesc: "Mahar, box & biaya",
    icon: PackageOpen,
    completeOnly: true,
  },
  {
    href: "/checklist",
    label: "Checklist & Timeline",
    shortDesc: "Tugas H-12 s/d Hari-H",
    icon: ListChecks,
    completeOnly: true,
  },
];

const DEMO_CORE_NAV: NavItem[] = [
  { href: "/demo", label: "Beranda", icon: Home },
  { href: "/demo/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/demo/angpao", label: "Angpao", icon: Gift },
  { href: "/demo/panduan", label: "Panduan", icon: BookOpen },
];

const DEMO_COMPLETE_NAV: NavItem[] = [
  {
    href: "/demo/undangan",
    label: "Undangan",
    shortDesc: "12 tema + RSVP",
    icon: Mail,
    completeOnly: true,
  },
  {
    href: "/demo/tabungan",
    label: "Tabungan Bersama",
    shortDesc: "Target & setoran",
    icon: PiggyBank,
    completeOnly: true,
  },
  {
    href: "/demo/rundown",
    label: "Rundown Acara",
    shortDesc: "Jadwal akad & resepsi",
    icon: Clock,
    completeOnly: true,
  },
  {
    href: "/demo/dokumen-kua",
    label: "Dokumen KUA & Legal",
    shortDesc: "N1-N4 & syarat KUA",
    icon: FileCheck2,
    completeOnly: true,
  },
  {
    href: "/demo/seserahan",
    label: "Seserahan & Hadiah",
    shortDesc: "Mahar, box & biaya",
    icon: PackageOpen,
    completeOnly: true,
  },
  {
    href: "/demo/checklist",
    label: "Checklist & Timeline",
    shortDesc: "Tugas H-12 s/d Hari-H",
    icon: ListChecks,
    completeOnly: true,
  },
];

const MOBILE_PRIMARY_TABS: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/undangan", label: "Undangan", icon: Mail },
  { href: "/angpao", label: "Angpao", icon: Gift },
];

const DEMO_MOBILE_PRIMARY_TABS: NavItem[] = [
  { href: "/demo", label: "Beranda", icon: Home },
  { href: "/demo/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/demo/undangan", label: "Undangan", icon: Mail },
  { href: "/demo/angpao", label: "Angpao", icon: Gift },
];

interface AppShellProps {
  children: React.ReactNode;
  userName?: string;
  avatarUrl?: string | null;
  workspaceId?: string | null;
  workspacePlan?: PlanType | null;
  demoMode?: boolean;
}

export function AppShell({
  children,
  userName,
  avatarUrl,
  workspaceId,
  workspacePlan = null,
  demoMode = false,
}: AppShellProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const coreNavItems = demoMode ? DEMO_CORE_NAV : CORE_DESKTOP_NAV;
  const completeNavItems = demoMode ? DEMO_COMPLETE_NAV : COMPLETE_DESKTOP_NAV;
  const mobilePrimaryTabs = demoMode
    ? DEMO_MOBILE_PRIMARY_TABS
    : MOBILE_PRIMARY_TABS;
  const homeHref = demoMode ? "/demo" : "/dashboard";
  const isLockedComplete = !demoMode && workspacePlan === "WEDDING_ONLY";

  const drawerCompleteItems = completeNavItems.filter(
    (item) =>
      item.href !== "/undangan" && item.href !== "/demo/undangan"
  );

  const handleResetDemo = () => {
    const fresh = resetDemoSession();
    queryClient.setQueryData(["workspace-data", DEMO_WORKSPACE_ID], fresh);
    setMobileMenuOpen(false);
    toast.success(
      "Demo direset!",
      "Seluruh data contoh Dimas & Nadya kembali ke kondisi awal."
    );
  };

  // Reset optimistic pending state & tutup mobile drawer begitu route selesai termuat
  useEffect(() => {
    setPendingHref(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  const activePath = pendingHref ?? pathname;

  const isNavItemActive = (href: string) =>
    href === "/demo"
      ? activePath === "/demo"
      : activePath === href || activePath.startsWith(`${href}/`);

  const isMenuTabActive =
    mobileMenuOpen ||
    drawerCompleteItems.some((item) => isNavItemActive(item.href)) ||
    isNavItemActive(demoMode ? "/demo/panduan" : "/panduan") ||
    (!demoMode && isNavItemActive("/settings"));

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const alreadyActive = pathname === href || pathname.startsWith(`${href}/`);
    if (!alreadyActive) {
      setPendingHref(href);
    }
  };

  const initials = (userName || "NP")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-[100dvh] overflow-x-clip text-foreground flex flex-col md:flex-row">
      {/* Slim Top Progress Bar saat berpindah menu */}
      {pendingHref && (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-sage-100/80"
        >
          <div className="h-full w-1/2 animate-shimmer bg-gradient-to-r from-sage via-terracotta to-amberwarm" />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[#dddfeb] bg-white px-4 py-5 z-30 overflow-hidden">
        <Link
          href={homeHref}
          prefetch={true}
          onClick={() => handleNavClick(homeHref)}
          className="relative z-10 px-2 mb-6 shrink-0"
        >
          <NikahPlanLogo size="md" />
        </Link>

        <nav className="relative z-10 flex-1 overflow-y-auto pr-0.5 space-y-5 no-scrollbar">
          {/* Grup 1: Menu Utama */}
          <div className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#808080]">
              Menu Utama
            </p>
            {coreNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => handleNavClick(item.href)}
                  className={cn(
                    "relative flex items-center gap-3 rounded-[8px] px-3.5 py-2 text-sm transition-colors",
                    isActive
                      ? "font-semibold text-[#6161ff]"
                      : "font-normal text-[#535768] hover:bg-[#f0f3ff] hover:text-[#323338]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      className="absolute inset-0 rounded-[8px] bg-[#f0f3ff] border-l-[3px] border-[#6161ff]"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Icon className="relative h-4 w-4 shrink-0" />
                  <span className="relative truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Grup 2: Complete Couple Pass */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-3 pb-1">
              <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#6161ff]">
                <Sparkles className="h-3 w-3 text-[#fdab3d]" />
                Complete Pass
              </p>
              {isLockedComplete && (
                <span className="rounded-full bg-[#f0f3ff] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#6161ff]">
                  Upgrade
                </span>
              )}
            </div>
            {completeNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => handleNavClick(item.href)}
                  className={cn(
                    "relative flex items-center justify-between gap-2 rounded-[8px] px-3.5 py-2 text-sm transition-colors",
                    isActive
                      ? "font-semibold text-[#6161ff]"
                      : "font-normal text-[#535768] hover:bg-[#f0f3ff] hover:text-[#323338]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      className="absolute inset-0 rounded-[8px] bg-[#f0f3ff] border-l-[3px] border-[#6161ff]"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative flex items-center gap-3 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {isLockedComplete && (
                    <Lock className="relative h-3 w-3 shrink-0 text-[#808080]" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="relative z-10 mt-4 pt-3 border-t border-[#dddfeb]/70 shrink-0">
          {demoMode ? (
            <div className="space-y-2 rounded-[16px] bg-[#323338] p-3.5 text-white">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#dbdbff]">
                <Sparkles className="h-3.5 w-3.5 text-[#fdab3d]" />
                Mode Demo Gratis
              </div>
              <p className="text-[11px] leading-relaxed text-white/80">
                Bebas coba semua fitur Complete Couple Pass — data tidak disimpan ke server.
              </p>
              <Link
                href="/checkout"
                className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#6161ff] px-3 py-2 text-xs font-medium text-white hover:bg-[#5555df] transition-colors"
              >
                Aktifkan Sekarang
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex items-center justify-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[10.5px] font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
                <Link
                  href="/"
                  className="flex items-center justify-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[10.5px] font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Landing
                </Link>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="mb-2 flex w-full items-center gap-2.5 rounded-[12px] bg-[#edf1fc] px-3.5 py-2.5 text-left text-xs font-medium text-[#323338] hover:bg-[#dbdbff]/70 transition-colors"
              >
                <Headphones className="h-4 w-4 shrink-0 text-[#6161ff]" />
                <span className="truncate">Bantuan CS &amp; Masukan</span>
              </button>

              <Link
                href="/settings"
                prefetch={true}
                onClick={() => handleNavClick("/settings")}
                className="flex items-center gap-3 rounded-[12px] border border-[#dddfeb] bg-white p-2.5 hover:border-[#6161ff] hover:bg-[#f0f3ff]/50 transition-all"
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={userName || "Profil"}
                    className="h-8 w-8 rounded-full object-cover border border-[#dddfeb] shrink-0"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dbdbff] text-xs font-semibold text-[#323338]">
                    {initials}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#323338] truncate">
                    {userName || "Akun Pasangan"}
                  </p>
                  <p className="text-[10.5px] text-[#535768] truncate">
                    {workspacePlan === "COMPLETE_PASS"
                      ? "Complete Couple Pass"
                      : "Kelola profil & paket"}
                  </p>
                </div>
              </Link>
            </>
          )}
          <p className="mt-2.5 text-center font-mono text-[10px] text-[#808080]">
            NikahPlan {APP_VERSION_LABEL}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 w-full bg-[#f8f9fe] md:pl-64 pb-[calc(5.25rem+min(env(safe-area-inset-bottom,0px),16px))] md:pb-10">
        {demoMode && (
          <div className="sticky top-0 z-30 border-b border-white/10 bg-[#323338] px-4 pt-[calc(0.625rem+env(safe-area-inset-top))] pb-2.5 sm:py-2.5 text-white">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#dbdbff] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#323338]">
                  <Sparkles className="h-3 w-3 text-[#6161ff]" />
                  DEMO GRATIS
                </span>
                <span className="truncate text-[11.5px] text-white/90">
                  Coba seluruh fitur Complete Couple Pass — data contoh tidak disimpan ke server.
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Landing
                </Link>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
                <Link
                  href="/checkout"
                  className="inline-flex items-center gap-1 rounded-full bg-[#6161ff] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#5555df] transition-colors"
                >
                  Aktifkan
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        )}

        <div
          className={cn(
            "mx-auto w-full min-w-0 px-4 sm:px-6 sm:pt-7",
            demoMode ? "pt-4" : "pt-[calc(1.25rem+env(safe-area-inset-top))]",
            pathname === "/undangan" || pathname === "/demo/undangan"
              ? "max-w-6xl"
              : "max-w-3xl"
          )}
        >
          {!demoMode && <InstallPromptBanner />}
          {children}
        </div>
      </main>

      {/* Mobile Bottom Sheet Drawer untuk Menu Lengkap & Fitur Complete Pass */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 z-50 flex flex-col justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Menu Lengkap NikahPlan"
          >
            <motion.button
              type="button"
              aria-label="Tutup menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#323338]/55 backdrop-blur-xs"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-10 max-h-[84dvh] overflow-y-auto rounded-t-[24px] border-t border-[#dddfeb] bg-white px-4 pt-3 pb-[calc(1.25rem+min(env(safe-area-inset-bottom,0px),16px))] shadow-lift"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#dddfeb]" />

              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#dddfeb]/80">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#323338]">
                    <Sparkles className="h-4 w-4 text-[#6161ff]" />
                    Menu &amp; Fitur Complete Pass
                  </p>
                  <p className="text-[11px] text-[#535768] truncate">
                    {isLockedComplete
                      ? "Upgrade sekali bayar untuk membuka semua modul"
                      : "Akses cepat seluruh alat persiapan pernikahan"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#dddfeb] text-[#535768] hover:bg-[#f0f3ff]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Grid 5 Fitur Baru Complete Couple Pass */}
              <div className="mt-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6161ff]">
                    Eksklusif Complete Couple Pass
                  </span>
                  {isLockedComplete && (
                    <Link
                      href="/checkout?upgrade=1"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-[11px] font-semibold text-[#6161ff] hover:underline"
                    >
                      Upgrade →
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {drawerCompleteItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = isNavItemActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        prefetch={true}
                        onClick={() => handleNavClick(item.href)}
                        className={cn(
                          "flex flex-col gap-1.5 rounded-[16px] border p-3 transition-all",
                          isActive
                            ? "border-[#6161ff] bg-[#f0f3ff] text-[#6161ff]"
                            : "border-[#dddfeb] bg-white text-[#323338] hover:border-[#6161ff]/50 hover:bg-[#f0f3ff]/40"
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                              isActive
                                ? "bg-[#6161ff] text-white"
                                : "bg-[#f0f3ff] text-[#6161ff]"
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          {isLockedComplete && (
                            <Lock className="h-3.5 w-3.5 text-[#808080]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold leading-tight truncate">
                            {item.label}
                          </p>
                          {item.shortDesc && (
                            <p className="text-[10.5px] text-[#535768] truncate mt-0.5">
                              {item.shortDesc}
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Aksi Lainnya (Panduan, Profil, CS / Demo CTA) */}
              <div className="mt-4 pt-3 border-t border-[#dddfeb]/80 space-y-1.5">
                <Link
                  href={demoMode ? "/demo/panduan" : "/panduan"}
                  prefetch={true}
                  onClick={() =>
                    handleNavClick(demoMode ? "/demo/panduan" : "/panduan")
                  }
                  className="flex items-center justify-between gap-3 rounded-[12px] border border-[#dddfeb] bg-[#f8f9fe] px-3.5 py-2.5 text-xs font-semibold text-[#323338]"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <BookOpen className="h-4 w-4 shrink-0 text-[#fdab3d]" />
                    <span className="truncate">Pusat Panduan &amp; Skenario</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#808080]" />
                </Link>

                {demoMode ? (
                  <Link
                    href="/checkout"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-full bg-[#6161ff] px-4 py-2.5 text-xs font-semibold text-white shadow-glow"
                  >
                    <Sparkles className="h-4 w-4" />
                    Aktifkan Complete Couple Pass
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/settings"
                      prefetch={true}
                      onClick={() => handleNavClick("/settings")}
                      className="flex items-center justify-between gap-3 rounded-[12px] border border-[#dddfeb] bg-[#f8f9fe] px-3.5 py-2.5 text-xs font-semibold text-[#323338]"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <User className="h-4 w-4 shrink-0 text-[#6161ff]" />
                        <span className="truncate">Profil, Pasangan &amp; Pengaturan</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#808080]" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setSupportOpen(true);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-[12px] bg-[#edf1fc] px-3.5 py-2.5 text-xs font-semibold text-[#323338]"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Headphones className="h-4 w-4 shrink-0 text-[#6161ff]" />
                        <span className="truncate">Bantuan CS &amp; Masukan</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#808080]" />
                    </button>
                  </>
                )}

                <p className="pt-2 text-center font-mono text-[10.5px] text-[#808080]">
                  NikahPlan {APP_VERSION_LABEL}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar (5 Kolom: 4 Inti + 1 Menu Drawer) */}
      <nav
        aria-label="Navigasi utama"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#dddfeb] bg-white pb-[min(env(safe-area-inset-bottom,0px),16px)] after:pointer-events-none after:content-[''] after:absolute after:inset-x-0 after:top-full after:h-16 after:bg-white"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 h-14 px-1">
          {mobilePrimaryTabs.map((item) => {
            const Icon = item.icon;
            const isActive = !mobileMenuOpen && isNavItemActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => handleNavClick(item.href)}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors",
                  isActive
                    ? "text-[#6161ff] font-semibold"
                    : "text-[#535768] hover:text-[#323338]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-indicator"
                    className="absolute top-0 h-[2.5px] w-9 rounded-full bg-[#6161ff]"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform",
                    isActive && "stroke-[2.2] text-[#6161ff]"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Buka menu fitur lainnya"
            className={cn(
              "relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors",
              isMenuTabActive
                ? "text-[#6161ff] font-semibold"
                : "text-[#535768] hover:text-[#323338]"
            )}
          >
            {isMenuTabActive && (
              <motion.span
                layoutId="mobile-nav-indicator"
                className="absolute top-0 h-[2.5px] w-9 rounded-full bg-[#6161ff]"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <LayoutGrid
              className={cn(
                "h-5 w-5 transition-transform",
                isMenuTabActive && "stroke-[2.2] text-[#6161ff]"
              )}
            />
            <span>Menu</span>
          </button>
        </div>
      </nav>

      {!demoMode && (
        <SupportFeedbackDialog
          open={supportOpen}
          onOpenChange={setSupportOpen}
        />
      )}
      <QuickAddFab workspaceId={workspaceId} userName={userName} />
    </div>
  );
}
