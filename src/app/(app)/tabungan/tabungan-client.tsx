"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  PiggyBank,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import type { WorkspaceBundle } from "@/lib/workspace-data";
import type { SavingsContributor } from "@/types/database";
import { fetchWorkspaceBundleOfflineFirst } from "@/lib/offline/query-helpers";
import { saveWorkspaceSnapshot } from "@/lib/offline/sync-engine";
import { useWorkspaceRealtime } from "@/hooks/use-workspace-realtime";
import { formatIDR } from "@/lib/utils";
import { SyncStatusBadge } from "@/components/dashboard/sync-status-badge";
import { SavingsTrackerCard } from "@/components/dashboard/savings-tracker-card";
import { CompletePassGate } from "@/components/plan/complete-pass-gate";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface TabunganClientProps {
  initialBundle: WorkspaceBundle;
  actorName: string;
}

export function TabunganClient({
  initialBundle,
  actorName,
}: TabunganClientProps) {
  const queryClient = useQueryClient();
  const [filterContributor, setFilterContributor] = useState<
    "ALL" | SavingsContributor
  >("ALL");

  const { data: bundle = initialBundle } = useQuery({
    queryKey: ["workspace-data", initialBundle.workspace.id],
    queryFn: () =>
      fetchWorkspaceBundleOfflineFirst(
        initialBundle.workspace.id,
        initialBundle
      ),
    initialData: initialBundle,
    staleTime: 10_000,
  });

  useEffect(() => {
    void saveWorkspaceSnapshot(bundle);
  }, [bundle]);

  useWorkspaceRealtime(bundle.workspace.id);

  const { workspace, items, payments } = bundle;
  const savings = useMemo(() => bundle.savings ?? [], [bundle.savings]);

  const refreshData = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["workspace-data", workspace.id],
    });
  };

  const summary = useMemo(() => {
    const weddingItemIds = new Set(
      items.filter((i) => i.phase === "WEDDING").map((i) => i.id)
    );
    const unpaidWeddingPayments = payments.filter(
      (p) => weddingItemIds.has(p.item_id) && !p.is_paid
    );
    const remainingObligation = unpaidWeddingPayments.reduce(
      (acc, p) => acc + Number(p.amount),
      0
    );

    const byContributor: Record<SavingsContributor, number> = {
      JOINT: 0,
      GROOM: 0,
      BRIDE: 0,
    };
    for (const s of savings) {
      byContributor[s.contributor] =
        (byContributor[s.contributor] ?? 0) + Number(s.amount);
    }

    const totalSaved =
      byContributor.JOINT + byContributor.GROOM + byContributor.BRIDE;
    const targetBudget = Math.max(
      Number(workspace.wedding_budget_target) || 0,
      remainingObligation
    );
    const progressPct =
      targetBudget > 0
        ? Math.min(100, Math.round((totalSaved / targetBudget) * 100))
        : 0;

    return {
      unpaidWeddingPayments,
      remainingObligation,
      byContributor,
      totalSaved,
      targetBudget,
      progressPct,
    };
  }, [items, payments, savings, workspace.wedding_budget_target]);

  const filteredSavings = useMemo(() => {
    if (filterContributor === "ALL") return savings;
    return savings.filter((s) => s.contributor === filterContributor);
  }, [savings, filterContributor]);

  if (workspace.plan !== "COMPLETE_PASS") {
    return (
      <CompletePassGate
        title="Tabungan Bersama & Proyeksi Cashflow Hari-H"
        description="Paket aktif Anda adalah Wedding Only Pass. Upgrade ke Complete Couple Pass untuk mencatat setoran tabungan Pria, Wanita, dan Bersama, mengatur target menabung bulanan, serta memantau kecukupan dana terhadap jadwal termin DP vendor."
        highlights={[
          {
            title: "Porsi Kontribusi Transparan",
            detail:
              "Pisahkan setoran Pihak Pria, Pihak Wanita, dan Rekening Bersama secara rapi dan real-time.",
          },
          {
            title: "Proyeksi Cashflow 4 Bulan",
            detail:
              "Bandingkan otomatis proyeksi tabungan bulanan terhadap jadwal DP & pelunasan vendor mendatang.",
          },
          {
            title: "Target Menabung Berdua",
            detail:
              "Atur target setoran bulanan masing-masing pasangan agar dana siap sebelum hari-H.",
          },
          {
            title: "Sinkron Offline & Pasangan",
            detail:
              "Catat setoran dari HP kapan saja, otomatis tersinkron ke akun pasangan tanpa rekap manual.",
          },
        ]}
      />
    );
  }

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#323338]">
              Tabungan Bersama
            </h1>
            <Badge className="rounded-full bg-[#f0f3ff] text-[#6161ff] border border-[#6161ff]/20 text-[11px]">
              <Sparkles className="h-3 w-3 text-[#fdab3d]" />
              Complete Pass
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#535768] mt-0.5">
            Pantau setoran rutin pasangan &amp; kesiapan dana sebelum jatuh tempo vendor.
          </p>
        </div>
        <SyncStatusBadge />
      </div>

      {/* Hero Summary Card */}
      <Card className="relative overflow-hidden rounded-[24px] border-0 bg-[#323338] text-white shadow-lift">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#6161ff]/30 blur-3xl"
        />
        <CardContent className="relative z-10 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-white/75 flex items-center gap-1.5">
                <PiggyBank className="h-4 w-4 text-[#fdab3d]" />
                Total Tabungan Terkumpul
              </p>
              <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1 tabular-nums">
                {formatIDR(summary.totalSaved)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2 text-right">
              <p className="text-[11px] text-white/75">Sisa Tagihan Vendor</p>
              <p className="text-sm font-semibold tabular-nums text-[#fdab3d]">
                {formatIDR(summary.remainingObligation)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>Progres terhadap target ({formatIDR(summary.targetBudget)})</span>
              <span className="font-semibold text-white">{summary.progressPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#6161ff] transition-all duration-500"
                style={{ width: `${summary.progressPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="rounded-2xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center justify-between sm:block">
              <p className="text-[11px] text-white/75 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-[#dbdbff]" />
                Rekening Bersama
              </p>
              <p className="text-sm font-semibold tabular-nums sm:mt-0.5">
                {formatIDR(summary.byContributor.JOINT)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center justify-between sm:block">
              <p className="text-[11px] text-white/75 flex items-center gap-1">
                <Wallet className="h-3.5 w-3.5 text-[#92c2f4]" />
                Pihak Pria
              </p>
              <p className="text-sm font-semibold tabular-nums sm:mt-0.5">
                {formatIDR(summary.byContributor.GROOM)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center justify-between sm:block">
              <p className="text-[11px] text-white/75 flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 text-[#fdab3d]" />
                Pihak Wanita
              </p>
              <p className="text-sm font-semibold tabular-nums sm:mt-0.5">
                {formatIDR(summary.byContributor.BRIDE)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter Pihak */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: "ALL", label: `Semua (${savings.length})` },
            { id: "JOINT", label: "Tabungan Bersama" },
            { id: "GROOM", label: "Pihak Pria" },
            { id: "BRIDE", label: "Pihak Wanita" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterContributor(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border ${
              filterContributor === tab.id
                ? "bg-[#6161ff] text-white border-[#6161ff]"
                : "bg-white text-[#535768] border-[#dddfeb] hover:bg-[#f0f3ff]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tracker Lengkap (Target Bulanan, Tambah Setoran, Proyeksi Cashflow, Riwayat) */}
      <SavingsTrackerCard
        workspace={workspace}
        savings={filteredSavings}
        unpaidWeddingPayments={summary.unpaidWeddingPayments}
        remainingObligation={summary.remainingObligation}
        actorName={actorName}
        onRefresh={refreshData}
      />
    </div>
  );
}
