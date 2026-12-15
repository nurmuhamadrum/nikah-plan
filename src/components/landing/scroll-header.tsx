"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Sticky top navigation strip sesuai monday.com DESIGN.md (nav-bar):
 * permukaan putih bersih dengan garis hairline #dddfeb.
 */
export function ScrollHeader({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b transition-all duration-150",
        scrolled ? "border-[#dddfeb] shadow-soft" : "border-[#dddfeb]/70"
      )}
    >
      {children}
    </header>
  );
}
