"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Check,
  Edit3,
  ListChecks,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import type { WorkspaceBundle } from "@/lib/workspace-data";
import type {
  WeddingTask,
  WeddingTaskAssignee,
  WeddingTaskPhase,
  WeddingTaskPriority,
} from "@/types/database";
import { fetchWorkspaceBundleOfflineFirst } from "@/lib/offline/query-helpers";
import {
  executeOfflineFirstMutation,
  saveWorkspaceSnapshot,
} from "@/lib/offline/sync-engine";
import { useWorkspaceRealtime } from "@/hooks/use-workspace-realtime";
import { logWorkspaceActivity } from "@/lib/activity-logger";
import {
  DEFAULT_TIMELINE_TEMPLATE,
  TASK_PHASE_META,
  TASK_PHASE_ORDER,
} from "@/lib/complete-pass-templates";

function getDaysUntil(dateStr: string): number | null {
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
import { useToast } from "@/components/providers/toast-provider";
import { useConfirm } from "@/components/providers/confirm-provider";
import { SyncStatusBadge } from "@/components/dashboard/sync-status-badge";
import { CompletePassGate } from "@/components/plan/complete-pass-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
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

interface ChecklistClientProps {
  initialBundle: WorkspaceBundle;
  actorName: string;
}

const ASSIGNEE_LABELS: Record<WeddingTaskAssignee, string> = {
  BOTH: "Berdua",
  GROOM: "Pria",
  BRIDE: "Wanita",
  FAMILY: "Keluarga",
  WO: "WO / Vendor",
};

const PRIORITY_META: Record<
  WeddingTaskPriority,
  { label: string; badgeClass: string }
> = {
  HIGH: {
    label: "Prioritas Tinggi",
    badgeClass: "bg-red-50 text-[#ff7575] border-red-200",
  },
  MEDIUM: {
    label: "Sedang",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  LOW: {
    label: "Santai",
    badgeClass: "bg-slate-100 text-[#535768] border-[#dddfeb]",
  },
};

export function ChecklistClient({
  initialBundle,
  actorName,
}: ChecklistClientProps) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();

  const [statusFilter, setStatusFilter] = useState<"ALL" | "TODO" | "DONE">(
    "ALL"
  );
  const [assigneeFilter, setAssigneeFilter] = useState<
    "ALL" | WeddingTaskAssignee
  >("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WeddingTask | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [phase, setPhase] = useState<WeddingTaskPhase>("H_MINUS_6");
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState<WeddingTaskAssignee>("BOTH");
  const [priority, setPriority] = useState<WeddingTaskPriority>("HIGH");
  const [dueDate, setDueDate] = useState("");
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
  const tasks = useMemo(
    () =>
      [...(bundle.weddingTasks ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
    [bundle.weddingTasks]
  );

  const daysUntilWedding = workspace.wedding_date
    ? getDaysUntil(workspace.wedding_date)
    : null;

  const stats = useMemo(() => {
    const done = tasks.filter((t) => t.is_done).length;
    const pct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;
    return { total: tasks.length, done, pct };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter === "TODO" && t.is_done) return false;
      if (statusFilter === "DONE" && !t.is_done) return false;
      if (assigneeFilter !== "ALL" && t.assignee !== assigneeFilter)
        return false;
      return true;
    });
  }, [tasks, statusFilter, assigneeFilter]);

  const groupedByPhase = useMemo(() => {
    return TASK_PHASE_ORDER.map((phaseKey) => ({
      phase: phaseKey,
      meta: TASK_PHASE_META[phaseKey],
      items: filteredTasks.filter((t) => t.phase === phaseKey),
    })).filter((g) => g.items.length > 0);
  }, [filteredTasks]);

  if (workspace.plan !== "COMPLETE_PASS") {
    return (
      <CompletePassGate
        title="Master Checklist & Timeline Persiapan Pernikahan"
        description="Paket aktif Anda adalah Wedding Only Pass. Upgrade ke Complete Couple Pass untuk mendapatkan panduan tugas terstruktur dari H-12 Bulan hingga Pasca Nikah, pembagian PIC (Pria, Wanita, Keluarga, WO), serta pelacakan progres berdua secara real-time."
        highlights={[
          {
            title: "Master Timeline H-12 Bulan s/d Hari-H",
            detail:
              "Muat 20+ tugas krusial pernikahan Indonesia agar tidak ada persiapan yang terlupa.",
          },
          {
            title: "Pembagian Tugas & Prioritas",
            detail:
              "Tentukan PIC tiap tugas (Pria, Wanita, Berdua, Keluarga, WO) dan tingkat prioritasnya.",
          },
          {
            title: "Hitung Mundur Otomatis",
            detail:
              "Terhubung langsung dengan tanggal pernikahan workspace Anda untuk memantau sisa waktu.",
          },
          {
            title: "Centang Instan Offline & Sinkron",
            detail:
              "Centang tugas selesai dari HP kapan saja, langsung terlihat di perangkat pasangan.",
          },
        ]}
      />
    );
  }

  const openCreate = (defaultPhase?: WeddingTaskPhase) => {
    setEditing(null);
    setPhase(defaultPhase ?? "H_MINUS_6");
    setTitle("");
    setAssignee("BOTH");
    setPriority("MEDIUM");
    setDueDate("");
    setNotes("");
    setDialogOpen(true);
  };

  const openEdit = (task: WeddingTask) => {
    setEditing(task);
    setPhase(task.phase);
    setTitle(task.title);
    setAssignee(task.assignee);
    setPriority(task.priority);
    setDueDate(task.due_date ?? "");
    setNotes(task.notes ?? "");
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
        phase,
        title: title.trim(),
        assignee,
        priority,
        is_done: editing ? editing.is_done : false,
        due_date: dueDate || null,
        notes: notes.trim() || null,
        sort_order: editing ? editing.sort_order : tasks.length,
      };

      await executeOfflineFirstMutation({
        workspaceId: workspace.id,
        table: "wedding_tasks",
        operation: editing ? "UPDATE" : "INSERT",
        recordId,
        payload,
        queryClient,
      });

      void logWorkspaceActivity({
        workspaceId: workspace.id,
        actorName,
        actionType: "UPDATE",
        summary: `${editing ? "Memperbarui" : "Menambahkan"} checklist: ${payload.title}`,
        entityPath: "/checklist",
      });

      setDialogOpen(false);
      toast.success(
        editing ? "Tugas diperbarui" : "Tugas ditambahkan",
        payload.title
      );
    } catch {
      toast.error("Gagal menyimpan tugas", "Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDone = async (task: WeddingTask) => {
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "wedding_tasks",
      operation: "UPDATE",
      recordId: task.id,
      payload: { is_done: !task.is_done },
      queryClient,
    });
  };

  const handleDelete = async (task: WeddingTask) => {
    const ok = await confirm({
      title: "Hapus tugas ini?",
      description: `"${task.title}" akan dihapus dari checklist & timeline.`,
      confirmLabel: "Hapus",
      variant: "destructive",
    });
    if (!ok) return;
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "wedding_tasks",
      operation: "DELETE",
      recordId: task.id,
      payload: null,
      queryClient,
    });
    toast.success("Tugas dihapus", task.title);
  };

  const handleLoadTemplate = async () => {
    setSeeding(true);
    try {
      for (let i = 0; i < DEFAULT_TIMELINE_TEMPLATE.length; i++) {
        const tpl = DEFAULT_TIMELINE_TEMPLATE[i];
        await executeOfflineFirstMutation({
          workspaceId: workspace.id,
          table: "wedding_tasks",
          operation: "INSERT",
          recordId: crypto.randomUUID(),
          payload: {
            workspace_id: workspace.id,
            ...tpl,
            is_done: false,
            due_date: null,
            sort_order: tasks.length + i,
          },
          queryClient,
        });
      }
      toast.success(
        "Master Timeline dimuat!",
        `${DEFAULT_TIMELINE_TEMPLATE.length} tugas persiapan dari H-12 Bulan hingga Pasca Nikah siap digunakan.`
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
              Checklist &amp; Timeline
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
          onClick={() => openCreate()}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Tambah Tugas
        </Button>
      </div>

      {/* Progress & Countdown Card */}
      <Card className="rounded-[24px] border border-[#dddfeb] bg-white shadow-card">
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#535768]">
                Progres Persiapan Pernikahan
              </p>
              <p className="font-display text-2xl font-semibold text-[#323338] mt-0.5">
                {stats.done} dari {stats.total} selesai{" "}
                <span className="text-sm font-medium text-[#6161ff]">
                  ({stats.pct}%)
                </span>
              </p>
            </div>
            {daysUntilWedding !== null && daysUntilWedding >= 0 && (
              <Badge className="rounded-full bg-[#f0f3ff] text-[#6161ff] border border-[#6161ff]/20 px-3 py-1 text-xs">
                <Calendar className="h-3.5 w-3.5" />
                H-{daysUntilWedding} Hari Menuju Akad
              </Badge>
            )}
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f0f3ff]">
            <div
              className="h-full rounded-full bg-[#6161ff] transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "ALL", label: "Semua" },
              { id: "TODO", label: "Belum Selesai" },
              { id: "DONE", label: "Selesai" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all border ${
                statusFilter === tab.id
                  ? "bg-[#6161ff] text-white border-[#6161ff]"
                  : "bg-white text-[#535768] border-[#dddfeb] hover:bg-[#f0f3ff]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Select
          value={assigneeFilter}
          onValueChange={(v) =>
            setAssigneeFilter(v as "ALL" | WeddingTaskAssignee)
          }
        >
          <SelectTrigger
            aria-label="Filter penanggung jawab"
            className="h-9 rounded-full px-3.5 text-xs font-semibold w-full sm:w-44"
          >
            <SelectValue placeholder="Semua PIC" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua PIC</SelectItem>
            <SelectItem value="BOTH">PIC: Berdua</SelectItem>
            <SelectItem value="GROOM">PIC: Pria</SelectItem>
            <SelectItem value="BRIDE">PIC: Wanita</SelectItem>
            <SelectItem value="FAMILY">PIC: Keluarga</SelectItem>
            <SelectItem value="WO">PIC: WO / Vendor</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Daftar Timeline per Fase */}
      {groupedByPhase.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={
            tasks.length === 0
              ? "Belum ada checklist & timeline"
              : "Tidak ada tugas yang cocok dengan filter"
          }
          description={
            tasks.length === 0
              ? "Muat Master Timeline Pernikahan Indonesia (H-12 Bulan hingga Pasca Nikah) dalam 1 klik."
              : "Ubah filter status/PIC atau tambahkan tugas baru."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {tasks.length === 0 && (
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
                  Muat Master Timeline
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => openCreate()}
              >
                <Plus className="h-4 w-4" />
                Tambah Manual
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-4">
          {groupedByPhase.map((group) => {
            const doneInPhase = group.items.filter((i) => i.is_done).length;
            return (
              <div key={group.phase} className="space-y-2">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h2 className="text-sm font-semibold text-[#323338]">
                    {group.meta.label}
                  </h2>
                  <span className="rounded-full bg-[#f0f3ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#6161ff]">
                    {doneInPhase}/{group.items.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {group.items.map((task) => {
                    const prio = PRIORITY_META[task.priority];
                    return (
                      <Card
                        key={task.id}
                        className={`rounded-[18px] border transition-colors ${
                          task.is_done
                            ? "border-[#dddfeb]/70 bg-[#f8f9fe]"
                            : "border-[#dddfeb] bg-white shadow-soft"
                        }`}
                      >
                        <CardContent className="p-3.5 flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleDone(task)}
                            aria-label={
                              task.is_done
                                ? "Tandai belum selesai"
                                : "Tandai selesai"
                            }
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              task.is_done
                                ? "border-[#6161ff] bg-[#6161ff] text-white"
                                : "border-[#cacbcd] bg-white hover:border-[#6161ff]"
                            }`}
                          >
                            {task.is_done && <Check className="h-3.5 w-3.5" />}
                          </button>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <p
                              className={`text-sm font-medium leading-snug ${
                                task.is_done
                                  ? "line-through text-[#808080]"
                                  : "text-[#323338]"
                              }`}
                            >
                              {task.title}
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#f0f3ff] px-2 py-0.5 font-semibold text-[#6161ff]">
                                <User className="h-3 w-3" />
                                {ASSIGNEE_LABELS[task.assignee]}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 font-semibold ${prio.badgeClass}`}
                              >
                                {prio.label}
                              </span>
                              {task.due_date && (
                                <span className="inline-flex items-center gap-1 text-[#535768]">
                                  <Calendar className="h-3 w-3" />
                                  {task.due_date}
                                </span>
                              )}
                            </div>

                            {task.notes && (
                              <p className="text-xs text-[#535768]">
                                {task.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => openEdit(task)}
                              aria-label="Edit tugas"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-[#ff7575] hover:bg-red-50 hover:text-red-600"
                              onClick={() => handleDelete(task)}
                              aria-label="Hapus tugas"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog Tambah / Edit Tugas */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-[#323338]">
              {editing ? "Edit Tugas Timeline" : "Tambah Tugas Timeline"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#535768]">
              Susun tugas persiapan berdasarkan fase waktu &amp; penanggung jawab.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="space-y-1">
              <Label className="text-xs">Fase Timeline</Label>
              <Select
                value={phase}
                onValueChange={(v) => setPhase(v as WeddingTaskPhase)}
              >
                <SelectTrigger className="h-10 rounded-xl">
                  <SelectValue placeholder="Pilih fase timeline" />
                </SelectTrigger>
                <SelectContent>
                  {TASK_PHASE_ORDER.map((k) => (
                    <SelectItem key={k} value={k}>
                      {TASK_PHASE_META[k].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Nama Tugas</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Fitting baju akad & resepsi terakhir"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Penanggung Jawab</Label>
                <Select
                  value={assignee}
                  onValueChange={(v) => setAssignee(v as WeddingTaskAssignee)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih PIC" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BOTH">Berdua</SelectItem>
                    <SelectItem value="GROOM">Pihak Pria</SelectItem>
                    <SelectItem value="BRIDE">Pihak Wanita</SelectItem>
                    <SelectItem value="FAMILY">Keluarga</SelectItem>
                    <SelectItem value="WO">WO / Vendor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Prioritas</Label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as WeddingTaskPriority)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih prioritas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HIGH">Tinggi</SelectItem>
                    <SelectItem value="MEDIUM">Sedang</SelectItem>
                    <SelectItem value="LOW">Santai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Target Tanggal (Opsional)</Label>
              <DatePicker
                value={dueDate}
                onChange={setDueDate}
                placeholder="Pilih tanggal..."
                displayMode="modal"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Catatan (Opsional)</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detail lokasi, vendor, atau hal yang perlu dibawa..."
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
                Simpan Tugas
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
