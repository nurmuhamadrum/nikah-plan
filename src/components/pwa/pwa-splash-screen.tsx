"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LogoMark } from "@/components/brand/logo-mark";

const SPLASH_SESSION_KEY = "nikahplan_pwa_splash_shown_v3";

/**
 * Branded Surface-Ink cold-start splash overlay (monday.com DESIGN.md).
 * Hanya muncul saat aplikasi dijalankan dalam mode PWA standalone
 * (Home Screen iOS / Android) dan maksimal 1x per sesi.
 */
export function PwaSplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as { standalone?: boolean }).standalone);

    if (!isStandalone) return;

    try {
      if (window.sessionStorage.getItem(SPLASH_SESSION_KEY)) return;
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Abaikan jika sessionStorage dibatasi browser
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 850);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="pwa-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#323338] px-6 text-white select-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            <LogoMark variant="dark" className="mb-5 h-20" />

            <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
              Nikah<span className="text-[#6161ff]">Plan</span>
            </h1>

            {/* Multi-status Work OS dots */}
            <div className="mt-3 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#ff7575]" />
              <span className="h-2 w-2 rounded-full bg-[#fdab3d]" />
              <span className="h-2 w-2 rounded-full bg-[#ffcc00]" />
              <span className="h-2 w-2 rounded-full bg-[#2a5c4e]" />
              <span className="h-2 w-2 rounded-full bg-[#6161ff]" />
            </div>

            <div className="mt-7 h-1 w-28 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 0.9, ease: "easeInOut", repeat: Infinity }}
                className="h-full w-2/3 rounded-full bg-[#6161ff]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
