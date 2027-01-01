"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import type { WorkspaceBundle } from "@/lib/workspace-data";
import type {
  RundownPhase,
  RundownStatus,
  WeddingRundown,
} from "@/types/database";
import { fetchWorkspaceBundleOfflineFirst } from "@/lib/offline/query-helpers";
import {
  executeOfflineFirstMutation,
  saveWorkspaceSnapshot,
} from "@/lib/offline/sync-engine";
import { useWorkspaceRealtime } from "@/hooks/use-workspace-realtime";
import { logWorkspaceActivity } from "@/lib/activity-logger";
import {
  DEFAULT_RUNDOWN_TEMPLATE,
  RUNDOWN_PHASE_META,
} from "@/lib/complete-pass-templates";
import { useToast } from "@/components/providers/toast-provider";
import { useConfirm } from "@/components/providers/confirm-provider";
import { SyncStatusBadge } from "@/components/dashboard/sync-status-badge";
import { CompletePassGate } from "@/components/plan/complete-pass-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { TimePicker } from "@/components/ui/time-picker";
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

interface RundownClientProps {
  initialBundle: WorkspaceBundle;
  actorName: string;
}

const STATUS_META: Record<
  RundownStatus,
  { label: string; next: RundownStatus; badgeClass: string }
> = {
  PLANNED: {
    label: "Terjadwal",
    next: "CONFIRMED",
    badgeClass: "bg-[#f0f3ff] text-[#535768] border-[#dddfeb]",
  },
  CONFIRMED: {
    label: "Terkonfirmasi",
    next: "DONE",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  DONE: {
    label: "Selesai",
    next: "PLANNED",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export function RundownClient({
  initialBundle,
  actorName,
}: RundownClientProps) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();

  const [phaseFilter, setPhaseFilter] = useState<"ALL" | RundownPhase>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WeddingRundown | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  // Form state
  const [eventPhase, setEventPhase] = useState<RundownPhase>("AKAD");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("09:00");
  const [title, setTitle] = useState("");
  const [pic, setPic] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<RundownStatus>("PLANNED");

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
  const rundowns = useMemo(
    () =>
      [...(bundle.rundowns ?? [])].sort((a, b) =>
        a.start_time.localeCompare(b.start_time) || a.sort_order - b.sort_order
      ),
    [bundle.rundowns]
  );

  const filtered = useMemo(() => {
    if (phaseFilter === "ALL") return rundowns;
    return rundowns.filter((r) => r.event_phase === phaseFilter);
  }, [rundowns, phaseFilter]);

  const confirmedCount = useMemo(
    () =>
      rundowns.filter((r) => r.status === "CONFIRMED" || r.status === "DONE")
        .length,
    [rundowns]
  );

  if (workspace.plan !== "COMPLETE_PASS") {
    return (
      <CompletePassGate
        title="Rundown Acara Hari-H & Koordinasi Panitia"
        description="Paket aktif Anda adalah Wedding Only Pass. Upgrade ke Complete Couple Pass untuk menyusun jadwal menit demi menit Persiapan, Akad, dan Resepsi lengkap dengan PIC vendor serta ekspor 1 klik ke grup WhatsApp."
        highlights={[
          {
            title: "Template Rundown Akad & Resepsi",
            detail:
              "Mulai langsung dari susunan acara standar pernikahan Indonesia dari pukul 04:30 hingga selesai.",
          },
          {
            title: "Detail PIC & Lokasi Sesi",
            detail:
              "Catat penanggung jawab (WO, MC, MUA, Keluarga) dan catatan khusus untuk setiap sesi.",
          },
          {
            title: "Salin Format WhatsApp 1 Klik",
            detail:
              "Bagikan rundown rapi langsung ke grup panitia keluarga, MC, dan tim vendor tanpa ketik ulang.",
          },
          {
            title: "Status Kesiapan Real-Time",
            detail:
              "Tandai sesi yang sudah terkonfirmasi dengan vendor atau selesai dijalankan saat hari-H.",
          },
        ]}
      />
    );
  }

  const openCreate = () => {
    setEditing(null);
    setEventPhase(phaseFilter === "ALL" ? "AKAD" : phaseFilter);
    setStartTime("08:00");
    setEndTime("09:00");
    setTitle("");
    setPic("");
    setLocation("");
    setNotes("");
    setStatus("PLANNED");
    setDialogOpen(true);
  };

  const openEdit = (item: WeddingRundown) => {
    setEditing(item);
    setEventPhase(item.event_phase);
    setStartTime(item.start_time);
    setEndTime(item.end_time ?? "");
    setTitle(item.title);
    setPic(item.pic ?? "");
    setLocation(item.location ?? "");
    setNotes(item.notes ?? "");
    setStatus(item.status);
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
        event_phase: eventPhase,
        start_time: startTime.trim() || "08:00",
        end_time: endTime.trim() || null,
        title: title.trim(),
        pic: pic.trim() || null,
        location: location.trim() || null,
        notes: notes.trim() || null,
        status,
        sort_order: editing ? editing.sort_order : rundowns.length,
      };

      await executeOfflineFirstMutation({
        workspaceId: workspace.id,
        table: "wedding_rundowns",
        operation: editing ? "UPDATE" : "INSERT",
        recordId,
        payload,
        queryClient,
      });

      void logWorkspaceActivity({
        workspaceId: workspace.id,
        actorName,
        actionType: "UPDATE",
        summary: `${editing ? "Memperbarui" : "Menambahkan"} rundown: ${payload.title} (${payload.start_time})`,
        entityPath: "/rundown",
      });

      setDialogOpen(false);
      toast.success(
        editing ? "Rundown diperbarui" : "Sesi rundown ditambahkan",
        `${payload.start_time} — ${payload.title}`
      );
    } catch {
      toast.error("Gagal menyimpan rundown", "Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleCycleStatus = async (item: WeddingRundown) => {
    const nextStatus = STATUS_META[item.status].next;
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "wedding_rundowns",
      operation: "UPDATE",
      recordId: item.id,
      payload: { status: nextStatus },
      queryClient,
    });
  };

  const handleDelete = async (item: WeddingRundown) => {
    const ok = await confirm({
      title: "Hapus sesi rundown?",
      description: `Sesi "${item.title}" (${item.start_time}) akan dihapus dari jadwal acara.`,
      confirmLabel: "Hapus",
      variant: "destructive",
    });
    if (!ok) return;
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "wedding_rundowns",
      operation: "DELETE",
      recordId: item.id,
      payload: null,
      queryClient,
    });
    toast.success("Sesi dihapus", item.title);
  };

  const handleLoadTemplate = async () => {
    setSeeding(true);
    try {
      for (let i = 0; i < DEFAULT_RUNDOWN_TEMPLATE.length; i++) {
        const tpl = DEFAULT_RUNDOWN_TEMPLATE[i];
        await executeOfflineFirstMutation({
          workspaceId: workspace.id,
          table: "wedding_rundowns",
          operation: "INSERT",
          recordId: crypto.randomUUID(),
          payload: {
            workspace_id: workspace.id,
            ...tpl,
            sort_order: rundowns.length + i,
          },
          queryClient,
        });
      }
      toast.success(
        "Template rundown dimuat!",
        `${DEFAULT_RUNDOWN_TEMPLATE.length} sesi Akad & Resepsi siap disesuaikan.`
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleCopyWhatsApp = async () => {
    const lines: string[] = [
      `*RUNDOWN ACARA — ${workspace.couple_title.toUpperCase()}*`,
      workspace.wedding_date ? `Tanggal: ${workspace.wedding_date}` : "",
      "",
    ];
    (["PERSIAPAN", "AKAD", "RESEPSI", "LAINNYA"] as RundownPhase[]).forEach(
      (phase) => {
        const items = rundowns.filter((r) => r.event_phase === phase);
        if (items.length === 0) return;
        lines.push(`*${RUNDOWN_PHASE_META[phase].label.toUpperCase()}*`);
        items.forEach((r) => {
          const time = r.end_time ? `${r.start_time}–${r.end_time}` : r.start_time;
          lines.push(`• ${time} | ${r.title}`);
          if (r.pic || r.location) {
            lines.push(
              `  PIC: ${r.pic || "-"} | Lokasi: ${r.location || "-"}`
            );
          }
        });
        lines.push("");
      }
    );
    lines.push("_Disusun rapi menggunakan NikahPlan.id_");

    try {
      await navigator.clipboard.writeText(lines.filter((l) => l !== undefined).join("\n"));
      setCopiedWa(true);
      toast.success(
        "Rundown disalin!",
        "Siap ditempel ke grup WhatsApp WO, MC, atau keluarga."
      );
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      toast.error("Gagal menyalin", "Browser membatasi akses clipboard.");
    }
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#323338]">
              Rundown Acara
            </h1>
            <Badge className="rounded-full bg-[#f0f3ff] text-[#6161ff] border border-[#6161ff]/20 text-[11px]">
              <Sparkles className="h-3 w-3 text-[#fdab3d]" />
              Complete Pass
            </Badge>
          </div>
          <SyncStatusBadge />
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          {rundowns.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyWhatsApp}
              className="w-full sm:w-auto"
            >
              {copiedWa ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span className="truncate">{copiedWa ? "Tersalin" : "Salin WA"}</span>
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={openCreate}
            className={
              rundowns.length === 0
                ? "col-span-2 w-full sm:w-auto"
                : "w-full sm:w-auto"
            }
          >
            <Plus className="h-4 w-4" />
            Tambah Sesi
          </Button>
        </div>
      </div>

      {/* KPI Ringkas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <Card className="rounded-[20px] border border-[#dddfeb] bg-white shadow-soft">
          <CardContent className="p-3.5">
            <p className="text-[11px] text-[#535768]">Total Sesi</p>
            <p className="font-display text-2xl font-semibold text-[#323338] mt-0.5">
              {rundowns.length}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-[20px] border border-[#dddfeb] bg-white shadow-soft">
          <CardContent className="p-3.5">
            <p className="text-[11px] text-[#535768]">Terkonfirmasi / Selesai</p>
            <p className="font-display text-2xl font-semibold text-[#6161ff] mt-0.5">
              {confirmedCount}/{rundowns.length}
            </p>
          </CardContent>
        </Card>
        <Card className="col-span-2 sm:col-span-1 rounded-[20px] border border-[#dddfeb] bg-[#f0f3ff] shadow-soft">
          <CardContent className="p-3.5 flex items-center justify-between sm:block">
            <p className="text-[11px] text-[#535768]">Rentang Waktu</p>
            <p className="font-display text-base sm:text-lg font-semibold text-[#323338] sm:mt-0.5">
              {rundowns.length > 0
                ? `${rundowns[0].start_time} – ${rundowns[rundowns.length - 1].end_time || rundowns[rundowns.length - 1].start_time}`
                : "Belum diatur"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Fase */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: "ALL", label: "Semua Sesi" },
            { id: "PERSIAPAN", label: "Persiapan" },
            { id: "AKAD", label: "Akad" },
            { id: "RESEPSI", label: "Resepsi" },
            { id: "LAINNYA", label: "Lainnya" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPhaseFilter(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border ${
              phaseFilter === tab.id
                ? "bg-[#6161ff] text-white border-[#6161ff]"
                : "bg-white text-[#535768] border-[#dddfeb] hover:bg-[#f0f3ff]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Daftar Rundown */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Clock}
          title={
            rundowns.length === 0
              ? "Belum ada jadwal rundown acara"
              : "Tidak ada sesi di kategori ini"
          }
          description={
            rundowns.length === 0
              ? "Muat template rundown Akad & Resepsi standar dalam 1 klik atau tambah sesi pertama Anda."
              : "Pilih tab lain atau tambahkan sesi baru untuk fase ini."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {rundowns.length === 0 && (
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
                  Muat Template Akad &amp; Resepsi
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
        <div className="space-y-3">
          {filtered.map((item) => {
            const phaseMeta = RUNDOWN_PHASE_META[item.event_phase];
            const statusMeta = STATUS_META[item.status];
            return (
              <Card
                key={item.id}
                className="rounded-[20px] border border-[#dddfeb] bg-white shadow-soft hover:border-[#6161ff]/40 transition-colors"
              >
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-start gap-3">
                  {/* Jam */}
                  <div className="flex sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-1.5 sm:w-28 shrink-0">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#f0f3ff] px-2.5 py-1 text-xs font-bold text-[#6161ff] tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      {item.start_time}
                      {item.end_time ? `–${item.end_time}` : ""}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${phaseMeta.badgeClass}`}
                    >
                      {phaseMeta.label}
                    </span>
                  </div>

                  {/* Detail */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#323338] leading-snug">
                        {item.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#535768]">
                      {item.pic && (
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="h-3.5 w-3.5 text-[#6161ff]" />
                          {item.pic}
                        </span>
                      )}
                      {item.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#fdab3d]" />
                          {item.location}
                        </span>
                      )}
                    </div>

                    {item.notes && (
                      <p className="text-xs text-[#535768] bg-[#f8f9fe] rounded-xl px-3 py-2 border border-[#dddfeb]/70">
                        {item.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(item)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${statusMeta.badgeClass}`}
                        title="Klik untuk ubah status"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {statusMeta.label}
                      </button>

                      <div className="flex items-center gap-1">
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
                          aria-label="Hapus sesi"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Dialog Tambah / Edit Sesi */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-[#323338]">
              {editing ? "Edit Sesi Rundown" : "Tambah Sesi Rundown"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#535768]">
              Atur waktu, PIC, dan lokasi agar seluruh panitia &amp; vendor sinkron.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Fase Acara</Label>
                <Select
                  value={eventPhase}
                  onValueChange={(v) => setEventPhase(v as RundownPhase)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih fase" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERSIAPAN">Persiapan</SelectItem>
                    <SelectItem value="AKAD">Akad / Pemberkatan</SelectItem>
                    <SelectItem value="RESEPSI">Resepsi</SelectItem>
                    <SelectItem value="LAINNYA">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as RundownStatus)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLANNED">Terjadwal</SelectItem>
                    <SelectItem value="CONFIRMED">Terkonfirmasi</SelectItem>
                    <SelectItem value="DONE">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Jam Mulai</Label>
                <TimePicker
                  value={startTime}
                  onChange={setStartTime}
                  placeholder="08:00"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Jam Selesai</Label>
                <TimePicker
                  value={endTime}
                  onChange={setEndTime}
                  placeholder="Opsional"
                  clearable
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Nama Kegiatan</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Prosesi Ijab Kabul & Foto Buku Nikah"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">PIC / Vendor</Label>
                <Input
                  value={pic}
                  onChange={(e) => setPic(e.target.value)}
                  placeholder="MC, WO, Penghulu"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Lokasi</Label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Meja Akad / Hall Utama"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Catatan Teknis (Opsional)</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Siapkan cincin, mahar, dan berkas KUA..."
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
                Simpan Sesi
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
