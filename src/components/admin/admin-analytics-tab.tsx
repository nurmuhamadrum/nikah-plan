"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  Eye,
  Globe,
  Loader2,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Smartphone,
  Sparkles,
  Tablet,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type RangeKey = "today" | "7d" | "30d" | "all";

interface AnalyticsResponse {
  migrationMissing?: boolean;
  range: RangeKey;
  summary?: {
    uniqueVisitors: number;
    pageViews: number;
    buttonClicks: number;
    demoVisitors: number;
    checkoutVisitors: number;
    checkoutAttempts: number;
    paidOrders: number;
  };
  funnel?: Array<{ label: string; count: number }>;
  topButtons?: Array<{
    eventName: string;
    buttonLabel: string;
    pagePath: string;
    section: string;
    clicks: number;
    uniqueSessions: number;
  }>;
  topPages?: Array<{
    pagePath: string;
    views: number;
    uniqueSessions: number;
  }>;
  sources?: Array<{ source: string; sessions: number }>;
  devices?: { mobile: number; tablet: number; desktop: number };
  recentClicks?: Array<{
    id: string;
    buttonLabel: string;
    eventName: string;
    pagePath: string;
    section: string;
    deviceType: string;
    source: string;
    createdAt: string;
  }>;
}

const RANGE_OPTIONS: Array<{ id: RangeKey; label: string }> = [
  { id: "today", label: "Hari Ini" },
  { id: "7d", label: "7 Hari" },
  { id: "30d", label: "30 Hari" },
  { id: "all", label: "Semua" },
];

export function AdminAnalyticsTab() {
  const [range, setRange] = useState<RangeKey>("7d");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (targetRange: RangeKey) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/analytics?range=${targetRange}`, {
        cache: "no-store",
      });
      const json = (await res.json()) as AnalyticsResponse & { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal memuat data analitik.");
      } else {
        setData(json);
      }
    } catch {
      setErrorMsg("Gagal terhubung ke server analitik.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(range);
  }, [range, loadAnalytics]);

  if (data?.migrationMissing) {
    return (
      <Card className="rounded-3xl border-amber-200 bg-amber-50/70">
        <CardContent className="p-6 flex items-start gap-3 text-sm text-amber-950">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Tabel Analitik Belum Dibuat di Supabase</p>
            <p className="text-xs leading-relaxed text-amber-900">
              Jalankan SQL pada file{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                supabase/migrations/20261206000011_analytics_events.sql
              </code>{" "}
              di Supabase SQL Editor, lalu klik muat ulang.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2 bg-white"
              onClick={() => loadAnalytics(range)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Periksa Ulang
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const summary = data?.summary ?? {
    uniqueVisitors: 0,
    pageViews: 0,
    buttonClicks: 0,
    demoVisitors: 0,
    checkoutVisitors: 0,
    checkoutAttempts: 0,
    paidOrders: 0,
  };
  const funnel = data?.funnel ?? [];
  const topButtons = data?.topButtons ?? [];
  const topPages = data?.topPages ?? [];
  const sources = data?.sources ?? [];
  const devices = data?.devices ?? { mobile: 0, tablet: 0, desktop: 0 };
  const recentClicks = data?.recentClicks ?? [];

  const maxFunnel = Math.max(1, funnel[0]?.count ?? 1);
  const maxBtnClicks = Math.max(1, topButtons[0]?.clicks ?? 1);
  const totalDevices = Math.max(
    1,
    devices.mobile + devices.tablet + devices.desktop
  );
  const checkoutConvPct =
    summary.uniqueVisitors > 0
      ? Math.round((summary.checkoutVisitors / summary.uniqueVisitors) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#141618] flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#4F6BF6]" />
            Analitik Pengunjung &amp; Klik Tombol
          </h2>
          <p className="text-xs text-[#5F6978]">
            Data first-party langsung dari database (tahan ad-blocker, tidak mencatat aktivitas admin).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-black/[0.08] bg-white p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  range === opt.id
                    ? "bg-[#141618] text-white"
                    : "text-[#5F6978] hover:text-[#141618]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadAnalytics(range)}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Refresh
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="rounded-2xl border-black/[0.06]">
          <CardContent className="p-4 space-y-1">
            <p className="text-[11px] font-semibold text-[#5F6978] flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#4F6BF6]" />
              Pengunjung Unik
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#141618]">
              {summary.uniqueVisitors.toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-[#5F6978]">
              {summary.pageViews.toLocaleString("id-ID")} total page views
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-black/[0.06]">
          <CardContent className="p-4 space-y-1">
            <p className="text-[11px] font-semibold text-[#5F6978] flex items-center gap-1.5">
              <MousePointerClick className="h-3.5 w-3.5 text-[#4F6BF6]" />
              Total Klik Tombol
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#141618]">
              {summary.buttonClicks.toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-[#5F6978]">
              Di semua halaman publik &amp; demo
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-black/[0.06]">
          <CardContent className="p-4 space-y-1">
            <p className="text-[11px] font-semibold text-[#5F6978] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#4F6BF6]" />
              Pengunjung Coba Demo
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#141618]">
              {summary.demoVisitors.toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-[#5F6978]">
              Membuka rute /demo/*
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-black/[0.06]">
          <CardContent className="p-4 space-y-1">
            <p className="text-[11px] font-semibold text-[#5F6978] flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              Masuk Checkout
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#141618]">
              {summary.checkoutVisitors.toLocaleString("id-ID")}{" "}
              <span className="text-xs font-semibold text-[#4F6BF6]">
                ({checkoutConvPct}%)
              </span>
            </p>
            <p className="text-[11px] text-[#5F6978]">
              {summary.checkoutAttempts} klik bayar · {summary.paidOrders} lunas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Funnel + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Conversion Funnel */}
        <Card className="lg:col-span-5 rounded-3xl border-black/[0.06]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">
              Funnel Konversi Pengunjung
            </CardTitle>
            <CardDescription className="text-xs">
              Lihat di tahap mana pengunjung berhenti sebelum membeli.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {funnel.map((step, idx) => {
              const pct = Math.min(
                100,
                Math.round((step.count / maxFunnel) * 100)
              );
              return (
                <div key={step.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141618]">
                      {idx + 1}. {step.label}
                    </span>
                    <span className="font-bold tabular-nums text-[#141618]">
                      {step.count.toLocaleString("id-ID")}{" "}
                      <span className="text-[11px] font-normal text-[#5F6978]">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F3F7]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#141726] to-[#4F6BF6] transition-all duration-500"
                      style={{ width: `${Math.max(step.count > 0 ? 4 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Leaderboard Tombol Paling Banyak Diklik */}
        <Card className="lg:col-span-7 rounded-3xl border-black/[0.06]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">
              Tombol Paling Sering Diklik User
            </CardTitle>
            <CardDescription className="text-xs">
              Evaluasi CTA, tema undangan, dan tombol mana yang paling menarik perhatian.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {topButtons.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#5F6978]">
                Belum ada data klik tombol pada rentang waktu ini.
              </p>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {topButtons.map((btn) => {
                  const barPct = Math.max(
                    6,
                    Math.round((btn.clicks / maxBtnClicks) * 100)
                  );
                  return (
                    <div
                      key={`${btn.eventName}-${btn.pagePath}-${btn.section}`}
                      className="rounded-2xl border border-black/[0.05] bg-[#FAFAFB] p-3 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#141618] truncate">
                            {btn.buttonLabel}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10.5px] text-[#5F6978]">
                            <span className="font-mono">{btn.pagePath}</span>
                            <span>&bull;</span>
                            <span>seksi: {btn.section}</span>
                            <span>&bull;</span>
                            <span className="font-mono text-[#4F6BF6]">
                              {btn.eventName}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold tabular-nums text-[#141618]">
                            {btn.clicks}×
                          </p>
                          <p className="text-[10px] text-[#5F6978]">
                            {btn.uniqueSessions} user
                          </p>
                        </div>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8ECF4]">
                        <div
                          className="h-full rounded-full bg-[#4F6BF6]"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pages, Sources, Devices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Top Pages */}
        <Card className="rounded-3xl border-black/[0.06]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-[#4F6BF6]" />
              Halaman Terpopuler
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {topPages.length === 0 ? (
              <p className="text-xs text-[#5F6978]">Belum ada kunjungan.</p>
            ) : (
              topPages.map((p) => (
                <div
                  key={p.pagePath}
                  className="flex items-center justify-between gap-2 text-xs py-1 border-b border-black/[0.04] last:border-0"
                >
                  <span className="font-mono text-[#141618] truncate">
                    {p.pagePath}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-[#141618]">
                    {p.views}{" "}
                    <span className="text-[10px] font-normal text-[#5F6978]">
                      ({p.uniqueSessions}u)
                    </span>
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Traffic Sources */}
        <Card className="rounded-3xl border-black/[0.06]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-[#4F6BF6]" />
              Sumber Traffic (Referrer / UTM)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {sources.length === 0 ? (
              <p className="text-xs text-[#5F6978]">Belum ada data sumber.</p>
            ) : (
              sources.map((s) => (
                <div
                  key={s.source}
                  className="flex items-center justify-between gap-2 text-xs py-1 border-b border-black/[0.04] last:border-0"
                >
                  <span className="font-medium text-[#141618] truncate">
                    {s.source}
                  </span>
                  <Badge variant="outline" className="text-[10.5px] tabular-nums">
                    {s.sessions} sesi
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Devices */}
        <Card className="rounded-3xl border-black/[0.06]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 text-[#4F6BF6]" />
              Perangkat Pengunjung
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Mobile (HP)", count: devices.mobile, icon: Smartphone },
              { label: "Desktop", count: devices.desktop, icon: Monitor },
              { label: "Tablet", count: devices.tablet, icon: Tablet },
            ].map((d) => {
              const Icon = d.icon;
              const pct = Math.round((d.count / totalDevices) * 100);
              return (
                <div key={d.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#141618]">
                      <Icon className="h-3.5 w-3.5 text-[#5F6978]" />
                      {d.label}
                    </span>
                    <span className="font-bold tabular-nums">
                      {d.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3F7]">
                    <div
                      className="h-full rounded-full bg-[#141726]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Live Recent Clicks */}
      <Card className="rounded-3xl border-black/[0.06]">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">
            Aktivitas Klik Terbaru (30 Terakhir)
          </CardTitle>
          <CardDescription className="text-xs">
            Riwayat tombol yang baru saja diklik pengunjung secara real-time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentClicks.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#5F6978]">
              Belum ada aktivitas klik tercatat.
            </p>
          ) : (
            <div className="divide-y divide-black/[0.05]">
              {recentClicks.map((ev) => (
                <div
                  key={ev.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#141618]">
                      {ev.buttonLabel}
                    </span>
                    <span className="ml-2 font-mono text-[11px] text-[#4F6BF6]">
                      {ev.pagePath}
                    </span>
                    <span className="ml-1.5 text-[11px] text-[#5F6978]">
                      ({ev.section})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#5F6978] shrink-0">
                    <span>{ev.deviceType}</span>
                    <span>&bull;</span>
                    <span>{ev.source}</span>
                    <span>&bull;</span>
                    <span className="tabular-nums">
                      {new Date(ev.createdAt).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
