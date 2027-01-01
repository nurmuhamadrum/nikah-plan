"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  FileCheck2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { WorkspaceBundle } from "@/lib/workspace-data";
import type {
  KuaDocStatus,
  KuaDocument,
  KuaOwnerSide,
} from "@/types/database";
import { fetchWorkspaceBundleOfflineFirst } from "@/lib/offline/query-helpers";
import {
  executeOfflineFirstMutation,
  saveWorkspaceSnapshot,
} from "@/lib/offline/sync-engine";
import { useWorkspaceRealtime } from "@/hooks/use-workspace-realtime";
import { logWorkspaceActivity } from "@/lib/activity-logger";
import { DEFAULT_KUA_TEMPLATE } from "@/lib/complete-pass-templates";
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

interface DokumenKuaClientProps {
  initialBundle: WorkspaceBundle;
  actorName: string;
}

const SIDE_META: Record<KuaOwnerSide, { label: string; badgeClass: string }> = {
  GROOM: {
    label: "Pihak Pria",
    badgeClass: "bg-[#f0f3ff] text-[#6161ff] border-[#6161ff]/20",
  },
  BRIDE: {
    label: "Pihak Wanita",
    badgeClass: "bg-pink-50 text-pink-700 border-pink-200",
  },
  JOINT: {
    label: "Bersama",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

const STATUS_META: Record<
  KuaDocStatus,
  { label: string; next: KuaDocStatus; badgeClass: string }
> = {
  TODO: {
    label: "Belum Diurus",
    next: "IN_PROGRESS",
    badgeClass: "bg-slate-100 text-[#535768] border-[#dddfeb]",
  },
  IN_PROGRESS: {
    label: "Sedang Diproses",
    next: "READY",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  READY: {
    label: "Berkas Siap",
    next: "SUBMITTED",
    badgeClass: "bg-[#f0f3ff] text-[#6161ff] border-[#6161ff]/25",
  },
  SUBMITTED: {
    label: "Diserahkan ke KUA",
    next: "TODO",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export function DokumenKuaClient({
  initialBundle,
  actorName,
}: DokumenKuaClientProps) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();

  const [sideFilter, setSideFilter] = useState<"ALL" | KuaOwnerSide>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<KuaDocument | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [ownerSide, setOwnerSide] = useState<KuaOwnerSide>("JOINT");
  const [docCode, setDocCode] = useState("");
  const [title, setTitle] = useState("");
  const [institution, setInstitution] = useState("");
  const [status, setStatus] = useState<KuaDocStatus>("TODO");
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
  const docs = useMemo(
    () =>
      [...(bundle.kuaDocuments ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
    [bundle.kuaDocuments]
  );

  const stats = useMemo(() => {
    const done = docs.filter(
      (d) => d.status === "READY" || d.status === "SUBMITTED"
    ).length;
    const submitted = docs.filter((d) => d.status === "SUBMITTED").length;
    const pct = docs.length > 0 ? Math.round((done / docs.length) * 100) : 0;
    return { total: docs.length, done, submitted, pct };
  }, [docs]);

  const filtered = useMemo(() => {
    if (sideFilter === "ALL") return docs;
    return docs.filter((d) => d.owner_side === sideFilter);
  }, [docs, sideFilter]);

  if (workspace.plan !== "COMPLETE_PASS") {
    return (
      <CompletePassGate
        title="Checklist Dokumen KUA & Legal Anti Terlewat"
        description="Paket aktif Anda adalah Wedding Only Pass. Upgrade ke Complete Couple Pass untuk melacak seluruh syarat administrasi nikah (N1–N4, RT/RW, Puskesmas TT, Surat Numpang Nikah, hingga pendaftaran SIMKAH KUA) secara terpisah untuk Pria, Wanita, dan Bersama."
        highlights={[
          {
            title: "Template Resmi KUA Indonesia",
            detail:
              "Langsung muat daftar berkas N1–N4, KTP/KK/Akta, pas foto latar biru, imunisasi TT, hingga SIMKAH.",
          },
          {
            title: "Pemisahan Pihak Pria & Wanita",
            detail:
              "Pasangan langsung tahu berkas mana yang harus diurus di kelurahan masing-masing.",
          },
          {
            title: "Status Berkas 4 Tahap",
            detail:
              "Pantau perkembangan dari Belum Diurus → Sedang Diproses → Berkas Siap → Diserahkan ke KUA.",
          },
          {
            title: "Tenggat Waktu H-10 Kerja",
            detail:
              "Catat target tanggal selesai per dokumen agar pendaftaran KUA tepat waktu tanpa panik.",
          },
        ]}
      />
    );
  }

  const openCreate = () => {
    setEditing(null);
    setOwnerSide(sideFilter === "ALL" ? "JOINT" : sideFilter);
    setDocCode("");
    setTitle("");
    setInstitution("");
    setStatus("TODO");
    setDueDate("");
    setNotes("");
    setDialogOpen(true);
  };

  const openEdit = (doc: KuaDocument) => {
    setEditing(doc);
    setOwnerSide(doc.owner_side);
    setDocCode(doc.doc_code ?? "");
    setTitle(doc.title);
    setInstitution(doc.institution ?? "");
    setStatus(doc.status);
    setDueDate(doc.due_date ?? "");
    setNotes(doc.notes ?? "");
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
        owner_side: ownerSide,
        doc_code: docCode.trim() || null,
        title: title.trim(),
        institution: institution.trim() || null,
        status,
        due_date: dueDate || null,
        notes: notes.trim() || null,
        sort_order: editing ? editing.sort_order : docs.length,
      };

      await executeOfflineFirstMutation({
        workspaceId: workspace.id,
        table: "kua_documents",
        operation: editing ? "UPDATE" : "INSERT",
        recordId,
        payload,
        queryClient,
      });

      void logWorkspaceActivity({
        workspaceId: workspace.id,
        actorName,
        actionType: "UPDATE",
        summary: `${editing ? "Memperbarui" : "Menambahkan"} dokumen KUA: ${payload.title}`,
        entityPath: "/dokumen-kua",
      });

      setDialogOpen(false);
      toast.success(
        editing ? "Dokumen diperbarui" : "Dokumen ditambahkan",
        payload.title
      );
    } catch {
      toast.error("Gagal menyimpan dokumen", "Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleCycleStatus = async (doc: KuaDocument) => {
    const nextStatus = STATUS_META[doc.status].next;
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "kua_documents",
      operation: "UPDATE",
      recordId: doc.id,
      payload: { status: nextStatus },
      queryClient,
    });
  };

  const handleDelete = async (doc: KuaDocument) => {
    const ok = await confirm({
      title: "Hapus dokumen ini?",
      description: `"${doc.title}" akan dihapus dari checklist KUA & Legal.`,
      confirmLabel: "Hapus",
      variant: "destructive",
    });
    if (!ok) return;
    await executeOfflineFirstMutation({
      workspaceId: workspace.id,
      table: "kua_documents",
      operation: "DELETE",
      recordId: doc.id,
      payload: null,
      queryClient,
    });
    toast.success("Dokumen dihapus", doc.title);
  };

  const handleLoadTemplate = async () => {
    setSeeding(true);
    try {
      for (let i = 0; i < DEFAULT_KUA_TEMPLATE.length; i++) {
        const tpl = DEFAULT_KUA_TEMPLATE[i];
        await executeOfflineFirstMutation({
          workspaceId: workspace.id,
          table: "kua_documents",
          operation: "INSERT",
          recordId: crypto.randomUUID(),
          payload: {
            workspace_id: workspace.id,
            ...tpl,
            due_date: null,
            sort_order: docs.length + i,
          },
          queryClient,
        });
      }
      toast.success(
        "Checklist KUA dimuat!",
        `${DEFAULT_KUA_TEMPLATE.length} dokumen persyaratan KUA & Legal siap dilacak.`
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
              Dokumen KUA &amp; Legal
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
          Tambah Dokumen
        </Button>
      </div>

      {/* Progress Card */}
      <Card className="rounded-[24px] border border-[#dddfeb] bg-white shadow-card">
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#535768]">
                Kelengkapan Berkas KUA / Catatan Sipil
              </p>
              <p className="font-display text-2xl font-semibold text-[#323338] mt-0.5">
                {stats.done} dari {stats.total} berkas siap{" "}
                <span className="text-sm font-medium text-[#6161ff]">
                  ({stats.pct}%)
                </span>
              </p>
            </div>
            <Badge className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {stats.submitted} Diserahkan ke KUA
            </Badge>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f0f3ff]">
            <div
              className="h-full rounded-full bg-[#6161ff] transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
          <p className="text-[11px] text-[#535768]">
            Tip: Klik badge status pada tiap dokumen untuk memindahkan status secara cepat (Belum Diurus → Diproses → Siap → Diserahkan ke KUA).
          </p>
        </CardContent>
      </Card>

      {/* Filter Pihak */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: "ALL", label: `Semua (${docs.length})` },
            { id: "GROOM", label: "Pihak Pria" },
            { id: "BRIDE", label: "Pihak Wanita" },
            { id: "JOINT", label: "Bersama" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSideFilter(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border ${
              sideFilter === tab.id
                ? "bg-[#6161ff] text-white border-[#6161ff]"
                : "bg-white text-[#535768] border-[#dddfeb] hover:bg-[#f0f3ff]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Daftar Dokumen */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title={
            docs.length === 0
              ? "Belum ada checklist dokumen KUA"
              : "Tidak ada dokumen untuk pihak ini"
          }
          description={
            docs.length === 0
              ? "Muat template lengkap syarat nikah KUA (N1–N4, RT/RW, Puskesmas TT, SIMKAH) dalam 1 klik."
              : "Tambahkan dokumen khusus sesuai kebutuhan domisili atau instansi Anda."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {docs.length === 0 && (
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
                  Muat Template KUA Indonesia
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
          {filtered.map((doc) => {
            const sideMeta = SIDE_META[doc.owner_side];
            const statusMeta = STATUS_META[doc.status];
            return (
              <Card
                key={doc.id}
                className="rounded-[20px] border border-[#dddfeb] bg-white shadow-soft"
              >
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {doc.doc_code && (
                        <span className="rounded-lg bg-[#323338] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                          {doc.doc_code}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${sideMeta.badgeClass}`}
                      >
                        {sideMeta.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCycleStatus(doc)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${statusMeta.badgeClass}`}
                      title="Klik untuk ganti status"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {statusMeta.label}
                    </button>
                  </div>

                  <h3 className="text-sm font-semibold text-[#323338] leading-snug">
                    {doc.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#535768]">
                    {doc.institution && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-[#6161ff]" />
                        {doc.institution}
                      </span>
                    )}
                    {doc.due_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#fdab3d]" />
                        Target: {doc.due_date}
                      </span>
                    )}
                  </div>

                  {doc.notes && (
                    <p className="text-xs text-[#535768] bg-[#f8f9fe] rounded-xl px-3 py-2 border border-[#dddfeb]/70">
                      {doc.notes}
                    </p>
                  )}

                  <div className="flex justify-end gap-1 pt-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2.5 text-xs"
                      onClick={() => openEdit(doc)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-[#ff7575] hover:bg-red-50 hover:text-red-600"
                      onClick={() => handleDelete(doc)}
                      aria-label="Hapus dokumen"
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

      {/* Dialog Tambah / Edit Dokumen */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-[#323338]">
              {editing ? "Edit Dokumen KUA & Legal" : "Tambah Dokumen KUA"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#535768]">
              Catat persyaratan KUA, Catatan Sipil, atau surat dinas/instansi pasangan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Pihak</Label>
                <Select
                  value={ownerSide}
                  onValueChange={(v) => setOwnerSide(v as KuaOwnerSide)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih pihak" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GROOM">Pihak Pria</SelectItem>
                    <SelectItem value="BRIDE">Pihak Wanita</SelectItem>
                    <SelectItem value="JOINT">Bersama</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Kode Berkas</Label>
                <Input
                  value={docCode}
                  onChange={(e) => setDocCode(e.target.value)}
                  placeholder="N1-N4 / TT / SIMKAH"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Nama Dokumen</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Surat Izin Komandan / Numpang Nikah"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs">Instansi Tujuan</Label>
                <Input
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Kelurahan / KUA / Puskesmas"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Target Selesai</Label>
                <DatePicker
                  value={dueDate}
                  onChange={setDueDate}
                  placeholder="Pilih tanggal..."
                  displayMode="modal"
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as KuaDocStatus)}
              >
                <SelectTrigger className="h-10 rounded-xl">
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODO">Belum Diurus</SelectItem>
                  <SelectItem value="IN_PROGRESS">Sedang Diproses</SelectItem>
                  <SelectItem value="READY">Berkas Siap</SelectItem>
                  <SelectItem value="SUBMITTED">Diserahkan ke KUA</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Catatan (Opsional)</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Syarat lampiran, jam buka, atau kontak petugas..."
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
                Simpan Dokumen
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
