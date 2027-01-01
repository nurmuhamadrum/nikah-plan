"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  CheckCircle2,
  Edit3,
  Loader2,
  PackageOpen,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { WorkspaceBundle } from "@/lib/workspace-data";
import type {
  SeserahanItem,
  SeserahanItemType,
  SeserahanStatus,
} from "@/types/database";
import { fetchWorkspaceBundleOfflineFirst } from "@/lib/offline/query-helpers";
import {
  executeOfflineFirstMutation,
  saveWorkspaceSnapshot,
} from "@/lib/offline/sync-engine";
import { useWorkspaceRealtime } from "@/hooks/use-workspace-realtime";
import { logWorkspaceActivity } from "@/lib/activity-logger";
import { DEFAULT_SESERAHAN_TEMPLATE } from "@/lib/complete-pass-templates";
import { formatIDR } from "@/lib/utils";
import { useToast } from "@/components/providers/toast-provider";
import { useConfirm } from "@/components/providers/confirm-provider";
import { SyncStatusBadge } from "@/components/dashboard/sync-status-badge";
import { CompletePassGate } from "@/components/plan/complete-pass-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CurrencyInput } from "@/components/ui/currency-input";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SeserahanClientProps {
  initialBundle: WorkspaceBundle;
  actorName: string;
}

const TYPE_META: Record<SeserahanItemType, { label: string; badgeClass: string }> = {
  MAHAR: {
    label: "Mahar",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  SESERAHAN: {
    label: "Seserahan",
    badgeClass: "bg-[#f0f3ff] text-[#6161ff] border-[#6161ff]/20",
  },
  ANGSUL_ANGSUL: {
    label: "Angsul-Angsul",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  HADIAH_KELUARGA: {
    label: "Hadiah Keluarga",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

const STATUS_META: Record<
  SeserahanStatus,
  { label: string; next: SeserahanStatus; badgeClass: string }
> = {
  PLANNED: {
    label: "Rencana",
    next: "BOUGHT",
    badgeClass: "bg-slate-100 text-[#535768] border-[#dddfeb]",
  },
  BOUGHT: {
    label: "Sudah Dibeli",
    next: "WRAPPED",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  WRAPPED: {
    label: "Sudah Dihias/Box",
    next: "DELIVERED",
    badgeClass: "bg-[#f0f3ff] text-[#6161ff] border-[#6161ff]/25",
  },
  DELIVERED: {
    label: "Diserahkan",
    next: "PLANNED",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export function SeserahanClient({
  initialBundle,
  actorName,
}: SeserahanClientProps) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();

  const [typeFilter, setTypeFilter] = useState<"ALL" | SeserahanItemType>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SeserahanItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [itemType, setItemType] = useState<SeserahanItemType>("SESERAHAN");
  const [category, setCategory] = useState("Busana");
  const [title, setTitle] = useState("");
  const [estimatedPrice, setEstimatedPrice] = useState<string>("");
  const [actualPrice, setActualPrice] = useState<string>("");
  const [status, setStatus] = useState<SeserahanStatus>("PLANNED");
  const [boxLabel, setBoxLabel] = useState("");
  const [notes, setNotes] = useState("");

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

  const { workspace } = bundle;
  const items = useMemo(
    () =>
      [...(bundle.seserahanItems ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
    [bundle.seserahanItems]
  );

  const stats = useMemo(() => {
    const estimatedTotal = items.reduce(
      (sum, i) => sum + Number(i.estimated_price || 0),
      0
    );
    const actualTotal = items.reduce(
      (sum, i) => sum + Number(i.actual_price || 0),
      0
    );
    const readyCount = items.filter(
      (i) => i.status === "BOUGHT" || i.status === "WRAPPED" || i.status === "DELIVERED"
    ).length;
    const wrappedCount = items.filter(
      (i) => i.status === "WRAPPED" || i.status === "DELIVERED"
    ).length;
    return {
      total: items.length,
      readyCount,
      wrappedCount,
      estimatedTotal,
      actualTotal,
    };
  }, [items]);

  const filtered = useMemo(() => {
    if (typeFilter === "ALL") return items;
    return items.filter((i) => i.item_type === typeFilter);
  }, [items, typeFilter]);

  if (workspace.plan !== "COMPLETE_PASS") {
    return (
      <CompletePassGate
        title="Daftar Seserahan, Mahar & Hadiah Keluarga"
        description="Paket aktif Anda adalah Wedding Only Pass. Upgrade ke Complete Couple Pass untuk mencatat seluruh isi box seserahan, mahar, angsul-angsul, estimasi vs realisasi belanja, hingga status hias kotak."
        highlights={[
          {
            title: "Template Seserahan Populer",
            detail:
              "Muat daftar lengkap mahar, alat sholat, skincare, busana, kue tradisional, hingga seragam keluarga.",
          },
          {
            title: "Kontrol Estimasi vs Realisasi",
            detail:
              "Pantau total belanja seserahan agar tidak melebihi anggaran yang direncanakan.",
          },
          {
            title: "Penomoran Kotak / Box Hias",
            detail:
              "Tandai isi per box (Box 1, Box 2, Frame Mahar) agar mudah dicek saat serah terima akad.",
          },
          {
            title: "Status Belanja 4 Tahap",
            detail:
              "Lacak progres dari Rencana → Sudah Dibeli → Sudah Dihias/Box → Diserahkan.",
          },
        ]}
      />
    );
  }

  const openCreate = () => {
    setEditing(null);
    setItemType(typeFilter === "ALL" ? "SESERAHAN" : typeFilter);
    setCategory("Lainnya");
    setTitle("");
    setEstimatedPrice("");
    setActualPrice("");
    setStatus("PLANNED");
    setBoxLabel(`Box ${items.length + 1}`);
    setNotes("");
    setDialogOpen(true);
  };

  const openEdit = (item: SeserahanItem) => {
    setEditing(item);
    setItemType(item.item_type);
    setCategory(item.category);
    setTitle(item.title);
    setEstimatedPrice(
      item.estimated_price ? String(Number(item.estimated_price)) : ""
    );
    setActualPrice(
      item.actual_price ? String(Number(item.actual_price)) : ""
    );
    setStatus(item.status);
    setBoxLabel(item.box_label ?? "");
    setNotes(item.notes ?? "");
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const recordId = editing ? editing.id : crypto.randomUUID();
      const payload = {
        workspace_id: workspace.id,
        item_type: itemType,
        category: category.trim() || "Lainnya",
        title: title.trim(),
        estimated_price: Math.max(0, Number(estimatedPrice) || 0),
        actual_price: Math.max(0, Number(actualPrice) || 0),
        status,
        box_label: boxLabel.trim() || null,
        notes: notes.trim() || null,
        sort_order: editing ? editing.sort_order : items.length,
      };

      await executeOfflineFirstMutation({
        workspaceId: workspace.id,
        table: "seserahan_items",
        operation: editing ? "UPDATE" : "INSERT",
        recordId,
        payload,
        queryClient,
      });

      void logWorkspaceActivity({
        workspaceId: workspace.id,
        actorName,
        actionType: "UPDATE",
        summary: `${editing ? "Memperbarui" : "Menambahkan"} seserahan: ${payload.title}`,
        entityPath: "/seserahan",
      });

      setDialogOpen(false);
      toast.success(
        editing ? "Item diperbarui" : "Item seserahan ditambahkan",
        payload.title
      );
    } catch {
      toast.error("Gagal menyimpan item", "Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleCycleStatus = async (item: SeserahanItem) => {
    const nextStatus = STATUS_META[item.status].next;
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "seserahan_items",
      operation: "UPDATE",
      recordId: item.id,
      payload: { status: nextStatus },
      queryClient,
    });
  };

  const handleDelete = async (item: SeserahanItem) => {
    const ok = await confirm({
      title: "Hapus item seserahan?",
      description: `"${item.title}" akan dihapus dari daftar seserahan & hadiah.`,
      confirmLabel: "Hapus",
      variant: "destructive",
    });
    if (!ok) return;
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "seserahan_items",
      operation: "DELETE",
      recordId: item.id,
      payload: null,
      queryClient,
    });
    toast.success("Item dihapus", item.title);
  };

  const handleLoadTemplate = async () => {
    setSeeding(true);
    try {
      for (let i = 0; i < DEFAULT_SESERAHAN_TEMPLATE.length; i++) {
        const tpl = DEFAULT_SESERAHAN_TEMPLATE[i];
        await executeOfflineFirstMutation({
          workspaceId: workspace.id,
          table: "seserahan_items",
          operation: "INSERT",
          recordId: crypto.randomUUID(),
          payload: {
            workspace_id: workspace.id,
            ...tpl,
            actual_price: 0,
            sort_order: items.length + i,
          },
          queryClient,
        });
      }
      toast.success(
        "Template seserahan dimuat!",
        `${DEFAULT_SESERAHAN_TEMPLATE.length} item Mahar, Seserahan & Hadiah siap disesuaikan.`
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#323338]">
              Seserahan &amp; Hadiah
            </h1>
            <Badge className="rounded-full bg-[#f0f3ff] text-[#6161ff] border border-[#6161ff]/20 text-[11px]">
              <Sparkles className="h-3 w-3 text-[#fdab3d]" />
              Complete Pass
            </Badge>
          </div>
          <SyncStatusBadge />
        </div>

        <Button
          type="button"
          size="sm"
          onClick={openCreate}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Tambah Item
        </Button>
      </div>

      {/* KPI Ringkas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <Card className="rounded-[20px] border border-[#dddfeb] bg-white shadow-soft">
          <CardContent className="p-3.5 flex items-center justify-between sm:block">
            <p className="text-[11px] text-[#535768]">Total Estimasi</p>
            <p className="font-display text-lg font-semibold text-[#323338] tabular-nums sm:mt-0.5">
              {formatIDR(stats.estimatedTotal)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-[20px] border border-[#dddfeb] bg-white shadow-soft">
          <CardContent className="p-3.5 flex items-center justify-between sm:block">
            <p className="text-[11px] text-[#535768]">Realisasi Belanja</p>
            <p className="font-display text-lg font-semibold text-[#6161ff] tabular-nums sm:mt-0.5">
              {formatIDR(stats.actualTotal)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-[20px] border border-[#dddfeb] bg-[#f0f3ff] shadow-soft">
          <CardContent className="p-3.5 flex items-center justify-between sm:block">
            <p className="text-[11px] text-[#535768]">Sudah Dibeli / Box</p>
            <p className="font-display text-lg font-semibold text-[#323338] sm:mt-0.5">
              {stats.readyCount}/{stats.total}{" "}
              <span className="text-xs font-normal text-[#535768]">
                ({stats.wrappedCount} dihias)
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Jenis */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: "ALL", label: `Semua (${items.length})` },
            { id: "MAHAR", label: "Mahar" },
            { id: "SESERAHAN", label: "Seserahan" },
            { id: "ANGSUL_ANGSUL", label: "Angsul-Angsul" },
            { id: "HADIAH_KELUARGA", label: "Hadiah Keluarga" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTypeFilter(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border ${
              typeFilter === tab.id
                ? "bg-[#6161ff] text-white border-[#6161ff]"
                : "bg-white text-[#535768] border-[#dddfeb] hover:bg-[#f0f3ff]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Daftar Item */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title={
            items.length === 0
              ? "Belum ada daftar seserahan & hadiah"
              : "Belum ada item pada kategori ini"
          }
          description={
            items.length === 0
              ? "Muat template Mahar, Seserahan, Angsul-Angsul & Hadiah Keluarga dalam 1 klik."
              : "Tambahkan item baru untuk kategori ini."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {items.length === 0 && (
                <Button
                  type="button"
                  onClick={handleLoadTemplate}
                  disabled={seeding}
                >
                  {seeding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Muat Template Seserahan
                </Button>
              )}
              <Button type="button" variant="outline" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Tambah Manual
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const typeMeta = TYPE_META[item.item_type];
            const statusMeta = STATUS_META[item.status];
            return (
              <Card
                key={item.id}
                className="rounded-[20px] border border-[#dddfeb] bg-white shadow-soft"
              >
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${typeMeta.badgeClass}`}
                      >
                        {typeMeta.label}
                      </span>
                      {item.box_label && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f8f9fe] border border-[#dddfeb] px-2 py-0.5 text-[10.5px] font-medium text-[#535768]">
                          <Box className="h-3 w-3 text-[#6161ff]" />
                          {item.box_label}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCycleStatus(item)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${statusMeta.badgeClass}`}
                      title="Klik untuk ganti status"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {statusMeta.label}
                    </button>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#323338] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-[#535768] mt-0.5">
                      Kategori: {item.category}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f8f9fe] border border-[#dddfeb]/70 px-3 py-2 text-xs">
                    <div>
                      <span className="text-[#535768]">Estimasi: </span>
                      <span className="font-semibold text-[#323338] tabular-nums">
                        {formatIDR(Number(item.estimated_price || 0))}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#535768]">Realisasi: </span>
                      <span className="font-semibold text-[#6161ff] tabular-nums">
                        {formatIDR(Number(item.actual_price || 0))}
                      </span>
                    </div>
                  </div>

                  {item.notes && (
                    <p className="text-xs text-[#535768]">{item.notes}</p>
                  )}

                  <div className="flex justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2.5 text-xs"
                      onClick={() => openEdit(item)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-[#ff7575] hover:bg-red-50 hover:text-red-600"
                      onClick={() => handleDelete(item)}
                      aria-label="Hapus item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Dialog Tambah / Edit Item */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-[#323338]">
              {editing ? "Edit Seserahan / Hadiah" : "Tambah Seserahan / Hadiah"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#535768]">
              Catat isi kotak seserahan, mahar, atau hadiah keluarga beserta biayanya.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Jenis</Label>
                <Select
                  value={itemType}
                  onValueChange={(v) => setItemType(v as SeserahanItemType)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih jenis" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MAHAR">Mahar</SelectItem>
                    <SelectItem value="SESERAHAN">Seserahan</SelectItem>
                    <SelectItem value="ANGSUL_ANGSUL">Angsul-Angsul</SelectItem>
                    <SelectItem value="HADIAH_KELUARGA">
                      Hadiah Keluarga
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Label Box / Kotak</Label>
                <Input
                  value={boxLabel}
                  onChange={(e) => setBoxLabel(e.target.value)}
                  placeholder="Box 1 / Frame Mahar"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Nama Item</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Seperangkat Alat Sholat & Sajadah"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Kategori</Label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Ibadah / Busana / Skincare"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as SeserahanStatus)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLANNED">Rencana</SelectItem>
                    <SelectItem value="BOUGHT">Sudah Dibeli</SelectItem>
                    <SelectItem value="WRAPPED">Sudah Dihias/Box</SelectItem>
                    <SelectItem value="DELIVERED">Diserahkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Estimasi Harga (Rp)</Label>
                <CurrencyInput
                  value={estimatedPrice}
                  onValueChange={setEstimatedPrice}
                  placeholder="1.500.000"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Realisasi Belanja (Rp)</Label>
                <CurrencyInput
                  value={actualPrice}
                  onValueChange={setActualPrice}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Catatan (Opsional)</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ukuran, merek, atau vendor hias box..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Item
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
