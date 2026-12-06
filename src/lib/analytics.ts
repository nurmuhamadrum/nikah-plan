"use client";

import type { AnalyticsEventType } from "@/types/database";

export type AnalyticsEventName =
  | "try_sandbox"
  | "view_pricing"
  | "begin_checkout"
  | "apply_promo"
  | "purchase"
  | "share_referral"
  | "click_calculator_cta"
  | "read_blog_cta";

export interface AnalyticsEventParams {
  plan?: string;
  value?: number;
  currency?: string;
  code?: string;
  source?: string;
  label?: string;
  section?: string;
  transaction_id?: string;
  [key: string]: string | number | boolean | undefined;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const META_STANDARD_EVENTS: Partial<Record<AnalyticsEventName, string>> = {
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  view_pricing: "ViewContent",
};

const SESSION_ID_KEY = "np_anon_sid_v1";

export function getOrCreateAnalyticsSessionId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(SESSION_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const next =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `sid-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(SESSION_ID_KEY, next);
    return next;
  } catch {
    return `sid-${Date.now()}`;
  }
}

export function getAnalyticsDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function extractCleanReferrer(): string | null {
  if (typeof document === "undefined" || !document.referrer) return null;
  try {
    const refUrl = new URL(document.referrer);
    if (refUrl.hostname === window.location.hostname) return null;
    return refUrl.hostname.replace(/^www\./, "").slice(0, 120);
  } catch {
    return null;
  }
}

export function sendFirstPartyAnalyticsEvent(payload: {
  eventType: AnalyticsEventType;
  eventName: string;
  buttonLabel?: string | null;
  pagePath?: string;
  section?: string | null;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  metadata?: Record<string, unknown>;
}): void {
  if (typeof window === "undefined") return;

  const pagePath = payload.pagePath || window.location.pathname || "/";
  if (pagePath === "/admin" || pagePath.startsWith("/admin/")) return;

  const body = JSON.stringify({
    sessionId: getOrCreateAnalyticsSessionId(),
    eventType: payload.eventType,
    eventName: payload.eventName.slice(0, 80),
    buttonLabel: payload.buttonLabel?.slice(0, 120) ?? null,
    pagePath: pagePath.slice(0, 200),
    section: payload.section?.slice(0, 60) ?? null,
    referrer: payload.referrer ?? extractCleanReferrer(),
    utmSource: payload.utmSource ?? null,
    utmMedium: payload.utmMedium ?? null,
    utmCampaign: payload.utmCampaign ?? null,
    deviceType: getAnalyticsDeviceType(),
    metadata: payload.metadata ?? {},
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
      const sent = navigator.sendBeacon("/api/analytics/track", blob);
      if (sent) return;
    }
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // Non-blocking
  }
}

/**
 * Mengirim event funnel konversi ke First-Party Supabase Analytics,
 * Google Analytics 4 (gtag), dan Meta Pixel (fbq).
 */
export function trackEvent(
  eventName: AnalyticsEventName,
  params: AnalyticsEventParams = {}
) {
  if (typeof window === "undefined") return;

  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) cleanParams[k] = v;
  }

  // 1. First-party database analytics (selalu aktif & tahan ad-blocker)
  sendFirstPartyAnalyticsEvent({
    eventType: "funnel_event",
    eventName,
    buttonLabel:
      typeof params.label === "string"
        ? params.label
        : typeof params.plan === "string"
          ? `${eventName} (${params.plan})`
          : eventName,
    section: typeof params.section === "string" ? params.section : null,
    metadata: cleanParams,
  });

  // 2. Google Analytics 4 (opsional)
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, cleanParams);
    }
  } catch {
    // Abaikan error pihak ketiga
  }

  // 3. Meta Pixel (opsional)
  try {
    if (typeof window.fbq === "function") {
      const metaStd = META_STANDARD_EVENTS[eventName];
      if (metaStd) {
        window.fbq("track", metaStd, {
          currency: cleanParams.currency ?? "IDR",
          value: cleanParams.value ?? 0,
          content_name: cleanParams.plan ?? cleanParams.label ?? eventName,
        });
      } else {
        window.fbq("trackCustom", eventName, cleanParams);
      }
    }
  } catch {
    // Abaikan error pihak ketiga
  }
}
