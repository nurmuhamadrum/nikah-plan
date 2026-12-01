"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LogoMark } from "@/components/brand/logo-mark";

const SPLASH_SESSION_KEY = "nikahplan_pwa_splash_shown_v1";

/**
 * Branded Midnight Velvet cold-start splash overlay.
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
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-midnight-luxury px-6 text-white select-none"
        >
          {/* Ambient Soft Radial Glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#4F6BF6]/25 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#4F6BF6]/10 blur-3xl" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            {/* Logo brand resmi — tanpa kotak agar menyatu dengan latar */}
            <LogoMark variant="dark" className="mb-5 h-20" />

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
              Nikah<span className="text-[#6F94FF]">Plan</span>
            </h1>
            <p className="mt-1 font-script text-2xl text-white/80">
              From &ldquo;I Do&rdquo; to Honeymoon
            </p>

            {/* Golden Shimmer Progress Pill */}
            <div className="mt-8 h-1 w-28 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 0.9, ease: "easeInOut", repeat: Infinity }}
                className="h-full w-2/3 rounded-full bg-gradient-to-r from-transparent via-[#6F94FF] to-transparent"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
