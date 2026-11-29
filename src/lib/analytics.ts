"use client";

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

/**
 * Mengirim event funnel konversi secara aman ke Google Analytics 4 (gtag)
 * dan Meta Pixel (fbq) jika script masing-masing aktif di production.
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

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, cleanParams);
    }
  } catch {
    // Abaikan error pihak ketiga
  }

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
