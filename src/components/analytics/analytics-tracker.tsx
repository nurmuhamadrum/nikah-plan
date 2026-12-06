"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { sendFirstPartyAnalyticsEvent } from "@/lib/analytics";

const AUTO_TRACK_PUBLIC_PREFIXES = [
  "/",
  "/demo",
  "/checkout",
  "/kalkulator-nikah",
  "/blog",
  "/user-guide",
  "/login",
  "/claim-account",
];

function shouldAutoTrackClicksOnPath(pathname: string): boolean {
  if (pathname === "/") return true;
  return AUTO_TRACK_PUBLIC_PREFIXES.some(
    (prefix) =>
      prefix !== "/" &&
      (pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}

function slugifyEventName(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return cleaned ? `click_${cleaned}` : "click_button";
}

function inferSection(el: HTMLElement): string | null {
  const explicit = el.closest<HTMLElement>("[data-track-section]");
  if (explicit?.dataset.trackSection) return explicit.dataset.trackSection;

  const sectionEl = el.closest("section[id]");
  if (sectionEl?.id) return sectionEl.id;

  if (el.closest("header")) return "navbar";
  if (el.closest("footer")) return "footer";
  if (el.closest("aside")) return "sidebar";
  if (el.closest("nav")) return "navigation";
  return "content";
}

/**
 * Pelacak otomatis First-Party Analytics:
 * 1) Merekam setiap `page_view` lengkap dengan UTM & referrer (kecuali `/admin*`).
 * 2) Menangkap klik pada elemen dengan `data-track-btn` maupun seluruh tombol/link
 *    pada halaman publik & demo agar evaluasi klik tombol 100% akurat.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPathRef = useRef<string>("");
  const lastClickRef = useRef<{ key: string; ts: number }>({ key: "", ts: 0 });

  // 1. Auto Page-View Tracker
  useEffect(() => {
    if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/")) {
      return;
    }

    const searchStr = searchParams?.toString() || "";
    const trackKey = `${pathname}?${searchStr}`;
    if (lastTrackedPathRef.current === trackKey) return;
    lastTrackedPathRef.current = trackKey;

    sendFirstPartyAnalyticsEvent({
      eventType: "page_view",
      eventName: "page_view",
      pagePath: pathname,
      utmSource: searchParams?.get("utm_source"),
      utmMedium: searchParams?.get("utm_medium"),
      utmCampaign: searchParams?.get("utm_campaign"),
    });
  }, [pathname, searchParams]);

  // 2. Global Button & CTA Click Delegation
  useEffect(() => {
    if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/")) {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const tagged = target.closest<HTMLElement>("[data-track-btn]");
      const interactive =
        tagged ??
        (shouldAutoTrackClicksOnPath(pathname)
          ? target.closest<HTMLElement>("button, a[href]")
          : null);

      if (!interactive) return;

      const rawLabel =
        interactive.dataset.trackLabel ||
        interactive.getAttribute("aria-label") ||
        interactive.innerText ||
        "";
      const cleanLabel = rawLabel.replace(/\s+/g, " ").trim().slice(0, 72);

      // Abaikan tombol tanpa teks/identitas jika tidak punya data-track-btn
      if (!tagged && !cleanLabel) return;

      const eventName =
        interactive.dataset.trackBtn || slugifyEventName(cleanLabel);
      const section = inferSection(interactive);
      const href =
        interactive.tagName === "A"
          ? (interactive as HTMLAnchorElement).getAttribute("href")
          : undefined;

      // Dedup klik ganda cepat (<250ms)
      const now = Date.now();
      const dedupKey = `${pathname}:${eventName}:${cleanLabel}`;
      if (
        lastClickRef.current.key === dedupKey &&
        now - lastClickRef.current.ts < 250
      ) {
        return;
      }
      lastClickRef.current = { key: dedupKey, ts: now };

      sendFirstPartyAnalyticsEvent({
        eventType: "button_click",
        eventName,
        buttonLabel: cleanLabel || eventName,
        pagePath: pathname,
        section,
        metadata: href ? { href } : {},
      });
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
    };
  }, [pathname]);

  return null;
}
