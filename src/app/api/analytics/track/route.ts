import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const trackEventSchema = z.object({
  sessionId: z.string().trim().min(6).max(80),
  eventType: z.enum(["page_view", "button_click", "funnel_event"]),
  eventName: z.string().trim().min(1).max(80),
  buttonLabel: z.string().trim().max(120).optional().nullable(),
  pagePath: z.string().trim().min(1).max(200),
  section: z.string().trim().max(60).optional().nullable(),
  referrer: z.string().trim().max(200).optional().nullable(),
  utmSource: z.string().trim().max(80).optional().nullable(),
  utmMedium: z.string().trim().max(80).optional().nullable(),
  utmCampaign: z.string().trim().max(120).optional().nullable(),
  deviceType: z.enum(["mobile", "tablet", "desktop"]).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|lighthouse|pagespeed|headlesschrome|facebookexternalhit|whatsapp|telegrambot/i;

function detectDeviceFromUA(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet|playbook|silk/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

/**
 * POST /api/analytics/track
 * Merekam page_view, button_click, dan funnel_event ke tabel `analytics_events`.
 * Mendukung navigator.sendBeacon (text/plain) maupun fetch JSON.
 */
export async function POST(request: Request) {
  try {
    const ua = request.headers.get("user-agent") || "";
    if (BOT_UA_PATTERN.test(ua)) {
      return NextResponse.json({ ok: true, ignored: "bot" });
    }

    const rawText = await request.text();
    if (!rawText || rawText.length > 8192) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    let jsonBody: unknown;
    try {
      jsonBody = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const parsed = trackEventSchema.safeParse(jsonBody);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const data = parsed.data;

    // Abaikan aktivitas di halaman admin agar analitik customer tetap bersih
    if (data.pagePath === "/admin" || data.pagePath.startsWith("/admin/")) {
      return NextResponse.json({ ok: true, ignored: "admin" });
    }

    let userId: string | null = null;
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userId = user?.id ?? null;
    } catch {
      // Pengunjung anonim tidak perlu sesi auth
    }

    const admin = createAdminClient();
    await admin.from("analytics_events").insert({
      session_id: data.sessionId,
      user_id: userId,
      event_type: data.eventType,
      event_name: data.eventName,
      button_label: data.buttonLabel || null,
      page_path: data.pagePath,
      section: data.section || null,
      referrer: data.referrer || null,
      utm_source: data.utmSource || null,
      utm_medium: data.utmMedium || null,
      utm_campaign: data.utmCampaign || null,
      device_type: data.deviceType || detectDeviceFromUA(ua),
      metadata: data.metadata ?? {},
    });

    return NextResponse.json({ ok: true });
  } catch {
    // Non-blocking: jangan ganggu pengalaman user jika tabel belum dimigrasi
    return NextResponse.json({ ok: true });
  }
}
