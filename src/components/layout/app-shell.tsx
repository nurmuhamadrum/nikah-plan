"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DEMO_WORKSPACE_ID, resetDemoSession } from "@/lib/demo-workspace";
import { NikahPlanLogo } from "@/components/brand/logo";
import { InstallPromptBanner } from "@/components/pwa/install-prompt-banner";
import { SupportFeedbackDialog } from "@/components/support/support-feedback-dialog";
import { QuickAddFab } from "@/components/layout/quick-add-fab";
import { useToast } from "@/components/providers/toast-provider";

const DESKTOP_NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/undangan", label: "Undangan", icon: Mail },
  { href: "/angpao", label: "Angpao", icon: Gift },
  { href: "/panduan", label: "Panduan", icon: BookOpen },
  { href: "/settings", label: "Profil", icon: User },
];

const MOBILE_NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/undangan", label: "Undangan", icon: Mail },
  { href: "/angpao", label: "Angpao", icon: Gift },
  { href: "/settings", label: "Profil", icon: User },
];

const DEMO_DESKTOP_NAV_ITEMS = [
  { href: "/demo", label: "Beranda", icon: Home },
  { href: "/demo/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/demo/undangan", label: "Undangan", icon: Mail },
  { href: "/demo/angpao", label: "Angpao", icon: Gift },
  { href: "/demo/panduan", label: "Panduan", icon: BookOpen },
];

const DEMO_MOBILE_NAV_ITEMS = [
  { href: "/demo", label: "Beranda", icon: Home },
  { href: "/demo/vendors", label: "Vendor", icon: ReceiptText },
  { href: "/demo/undangan", label: "Undangan", icon: Mail },
  { href: "/demo/angpao", label: "Angpao", icon: Gift },
  { href: "/checkout", label: "Aktifkan", icon: Sparkles },
];

interface AppShellProps {
  children: React.ReactNode;
  userName?: string;
  avatarUrl?: string | null;
  workspaceId?: string | null;
  demoMode?: boolean;
}

export function AppShell({
  children,
  userName,
  avatarUrl,
  workspaceId,
  demoMode = false,
}: AppShellProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);

  const desktopNavItems = demoMode ? DEMO_DESKTOP_NAV_ITEMS : DESKTOP_NAV_ITEMS;
  const mobileNavItems = demoMode ? DEMO_MOBILE_NAV_ITEMS : MOBILE_NAV_ITEMS;
  const homeHref = demoMode ? "/demo" : "/dashboard";

  const handleResetDemo = () => {
    const fresh = resetDemoSession();
    queryClient.setQueryData(["workspace-data", DEMO_WORKSPACE_ID], fresh);
    toast.success(
      "Demo direset!",
      "Seluruh data contoh Dimas & Nadya kembali ke kondisi awal."
    );
  };

  // Reset optimistic pending state begitu route tujuan selesai termuat
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const activePath = pendingHref ?? pathname;

  const handleNavClick = (href: string) => {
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
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[#dddfeb] bg-white px-4 py-6 z-30 overflow-hidden">
        <Link
          href={homeHref}
          prefetch={true}
          onClick={() => handleNavClick(homeHref)}
          className="relative z-10 px-2 mb-8"
        >
          <NikahPlanLogo size="md" />
        </Link>

        <nav className="relative z-10 flex-1 space-y-1">
          {desktopNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/demo"
                ? activePath === "/demo"
                : activePath === item.href || activePath.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => handleNavClick(item.href)}
                className={cn(
                  "relative flex items-center gap-3 rounded-[8px] px-3.5 py-2.5 text-sm transition-colors",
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
                <Icon className="relative h-4 w-4" />
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {demoMode ? (
          <div className="relative z-10 mt-auto space-y-2.5 rounded-[16px] bg-[#323338] p-4 text-white">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#dbdbff]">
              <Sparkles className="h-3.5 w-3.5 text-[#fdab3d]" />
              Mode Demo Gratis
            </div>
            <p className="text-[11.5px] leading-relaxed text-white/80">
              Input Anda tidak disimpan ke server. Aktifkan Couple Pass untuk simpan permanen &amp; undang pasangan.
            </p>
            <Link
              href="/checkout"
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#6161ff] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#5555df] transition-colors"
            >
              Aktifkan Sekarang
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleResetDemo}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Data Demo
            </button>
            <Link
              href="/"
              className="flex w-full items-center justify-center gap-1.5 px-3 py-1 text-[11px] font-medium text-[#dbdbff] hover:underline transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              Kembali ke Landing Page
            </Link>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="relative z-10 mt-auto mb-2.5 flex items-center gap-2.5 rounded-[12px] bg-[#edf1fc] px-3.5 py-2.5 text-left text-xs font-medium text-[#323338] hover:bg-[#dbdbff]/70 transition-colors"
            >
              <Headphones className="h-4 w-4 shrink-0 text-[#6161ff]" />
              <span className="truncate">Bantuan CS &amp; Masukan</span>
            </button>

            <Link
              href="/settings"
              prefetch={true}
              onClick={() => handleNavClick("/settings")}
              className="relative z-10 flex items-center gap-3 rounded-[12px] border border-[#dddfeb] bg-white p-3 hover:border-[#6161ff] hover:bg-[#f0f3ff]/50 transition-all"
            >
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={userName || "Profil"}
                  className="h-9 w-9 rounded-full object-cover border border-[#dddfeb]"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dbdbff] text-xs font-semibold text-[#323338]">
                  {initials}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#323338] truncate">
                  {userName || "Akun Pasangan"}
                </p>
                <p className="text-[11px] text-[#535768]">Kelola profil &amp; undangan</p>
              </div>
            </Link>
          </>
        )}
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
                  Bebas coba tambah vendor, termin, angpao &amp; 12 tema undangan — data tidak disimpan ke database.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Landing
                </Link>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
                <Link
                  href="/checkout"
                  className="inline-flex items-center gap-1 rounded-full bg-[#6161ff] px-3.5 py-1 text-[11px] font-medium text-white hover:bg-[#5555df] transition-colors"
                >
                  Aktifkan Sekarang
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

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi utama"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#dddfeb] bg-white pb-[min(env(safe-area-inset-bottom,0px),16px)] after:pointer-events-none after:content-[''] after:absolute after:inset-x-0 after:top-full after:h-16 after:bg-white"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 h-14 px-1">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isCta = demoMode && item.href === "/checkout";
            const isActive =
              item.href === "/demo"
                ? activePath === "/demo"
                : activePath === item.href || activePath.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => handleNavClick(item.href)}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors",
                  isCta
                    ? "text-[#6161ff] font-semibold"
                    : isActive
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
                    isCta
                      ? "text-[#6161ff] stroke-[2.2]"
                      : isActive && "stroke-[2.2] text-[#6161ff]"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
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
