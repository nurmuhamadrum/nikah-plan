import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

type RangeKey = "today" | "7d" | "30d" | "all";

function getStartDateForRange(range: RangeKey): string | null {
  const now = new Date();
  if (range === "today") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return start.toISOString();
  }
  if (range === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  }
  if (range === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  }
  return null;
}

/**
 * GET /api/admin/analytics?range=today|7d|30d|all
 * Mengembalikan agregasi analitik pengunjung, funnel konversi, dan klik tombol.
 */
export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const rawRange = url.searchParams.get("range") || "7d";
  const range: RangeKey =
    rawRange === "today" ||
    rawRange === "7d" ||
    rawRange === "30d" ||
    rawRange === "all"
      ? rawRange
      : "7d";

  const sinceIso = getStartDateForRange(range);
  const admin = createAdminClient();

  let eventsQuery = admin
    .from("analytics_events")
    .select(
      "id, session_id, event_type, event_name, button_label, page_path, section, referrer, utm_source, device_type, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(10000);

  if (sinceIso) {
    eventsQuery = eventsQuery.gte("created_at", sinceIso);
  }

  let paidQuery = admin
    .from("subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("status", "PAID");

  if (sinceIso) {
    paidQuery = paidQuery.gte("created_at", sinceIso);
  }

  const [eventsRes, paidRes] = await Promise.all([eventsQuery, paidQuery]);

  if (eventsRes.error) {
    const code = eventsRes.error.code || "";
    const msg = eventsRes.error.message || "";
    if (code === "42P01" || code === "PGRST205" || msg.includes("analytics_events")) {
      return NextResponse.json({
        migrationMissing: true,
        range,
      });
    }
    return NextResponse.json(
      { error: eventsRes.error.message },
      { status: 500 }
    );
  }

  const rows = eventsRes.data ?? [];
  const paidOrders = paidRes.count ?? 0;

  const allSessions = new Set<string>();
  const clickedSessions = new Set<string>();
  const demoSessions = new Set<string>();
  const checkoutPageSessions = new Set<string>();
  const beginCheckoutSessions = new Set<string>();

  const sessionSource = new Map<string, string>();
  const sessionDevice = new Map<string, "mobile" | "tablet" | "desktop">();

  const pageMap = new Map<
    string,
    { pagePath: string; views: number; sessions: Set<string> }
  >();
  const buttonMap = new Map<
    string,
    {
      eventName: string;
      buttonLabel: string;
      pagePath: string;
      section: string;
      clicks: number;
      sessions: Set<string>;
    }
  >();

  let pageViews = 0;
  let buttonClicks = 0;

  const recentClicks: Array<{
    id: string;
    buttonLabel: string;
    eventName: string;
    pagePath: string;
    section: string;
    deviceType: string;
    source: string;
    createdAt: string;
  }> = [];

  for (const row of rows) {
    allSessions.add(row.session_id);

    const dev =
      row.device_type === "mobile" || row.device_type === "tablet"
        ? row.device_type
        : "desktop";
    if (!sessionDevice.has(row.session_id)) {
      sessionDevice.set(row.session_id, dev);
    }

    const src =
      (row.utm_source && row.utm_source.trim()) ||
      (row.referrer && row.referrer.trim()) ||
      "Direct";
    if (!sessionSource.has(row.session_id) || sessionSource.get(row.session_id) === "Direct") {
      if (src !== "Direct" || !sessionSource.has(row.session_id)) {
        sessionSource.set(row.session_id, src);
      }
    }

    if (row.page_path === "/demo" || row.page_path.startsWith("/demo/")) {
      demoSessions.add(row.session_id);
    }
    if (row.page_path === "/checkout" || row.page_path.startsWith("/checkout/")) {
      checkoutPageSessions.add(row.session_id);
    }

    if (row.event_type === "page_view") {
      pageViews += 1;
      const existing = pageMap.get(row.page_path) ?? {
        pagePath: row.page_path,
        views: 0,
        sessions: new Set<string>(),
      };
      existing.views += 1;
      existing.sessions.add(row.session_id);
      pageMap.set(row.page_path, existing);
    } else if (row.event_type === "button_click") {
      buttonClicks += 1;
      clickedSessions.add(row.session_id);
      const label = (row.button_label || row.event_name || "Tombol").trim();
      const section = row.section || "content";
      const key = `${row.event_name}::${row.page_path}::${section}`;
      const existing = buttonMap.get(key) ?? {
        eventName: row.event_name,
        buttonLabel: label,
        pagePath: row.page_path,
        section,
        clicks: 0,
        sessions: new Set<string>(),
      };
      existing.clicks += 1;
      existing.sessions.add(row.session_id);
      buttonMap.set(key, existing);

      if (recentClicks.length < 30) {
        recentClicks.push({
          id: row.id,
          buttonLabel: label,
          eventName: row.event_name,
          pagePath: row.page_path,
          section,
          deviceType: dev,
          source: src,
          createdAt: row.created_at,
        });
      }
    } else if (row.event_type === "funnel_event") {
      if (row.event_name === "begin_checkout") {
        beginCheckoutSessions.add(row.session_id);
      }
      if (recentClicks.length < 30 && row.event_name !== "page_view") {
        recentClicks.push({
          id: row.id,
          buttonLabel: row.button_label || row.event_name,
          eventName: row.event_name,
          pagePath: row.page_path,
          section: row.section || "funnel",
          deviceType: dev,
          source: src,
          createdAt: row.created_at,
        });
      }
    }
  }

  const deviceCounts = { mobile: 0, tablet: 0, desktop: 0 };
  for (const dev of sessionDevice.values()) {
    deviceCounts[dev] += 1;
  }

  const sourceCounts = new Map<string, number>();
  for (const src of sessionSource.values()) {
    sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
  }

  const topButtons = Array.from(buttonMap.values())
    .map((b) => ({
      eventName: b.eventName,
      buttonLabel: b.buttonLabel,
      pagePath: b.pagePath,
      section: b.section,
      clicks: b.clicks,
      uniqueSessions: b.sessions.size,
    }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 25);

  const topPages = Array.from(pageMap.values())
    .map((p) => ({
      pagePath: p.pagePath,
      views: p.views,
      uniqueSessions: p.sessions.size,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 15);

  const sources = Array.from(sourceCounts.entries())
    .map(([source, sessions]) => ({ source, sessions }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 10);

  const uniqueVisitors = allSessions.size;

  const funnel = [
    { label: "Total Pengunjung Unik", count: uniqueVisitors },
    { label: "Klik Tombol / CTA", count: clickedSessions.size },
    { label: "Masuk Demo Gratis (/demo)", count: demoSessions.size },
    { label: "Buka Halaman Checkout", count: checkoutPageSessions.size },
    { label: "Klik Bayar (Midtrans)", count: beginCheckoutSessions.size },
    { label: "Pembayaran Lunas (PAID)", count: paidOrders },
  ];

  return NextResponse.json({
    migrationMissing: false,
    range,
    summary: {
      uniqueVisitors,
      pageViews,
      buttonClicks,
      demoVisitors: demoSessions.size,
      checkoutVisitors: checkoutPageSessions.size,
      checkoutAttempts: beginCheckoutSessions.size,
      paidOrders,
    },
    funnel,
    topButtons,
    topPages,
    sources,
    devices: deviceCounts,
    recentClicks,
  });
}
