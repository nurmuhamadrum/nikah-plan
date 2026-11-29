"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, BellOff, CalendarClock, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/providers/toast-provider";
import { useConfirm } from "@/components/providers/confirm-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const PUSH_FEATURE_IN_DEVELOPMENT = true;

export function PushNotificationCard() {
  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";
  const toast = useToast();
  const confirm = useConfirm();

  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (PUSH_FEATURE_IN_DEVELOPMENT) return;
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      return;
    }

    setSupported(true);

    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        setSubscribed(Boolean(sub));
      })
      .catch(() => {
        setSubscribed(false);
      });
  }, []);

  const handleEnable = async () => {
    if (!vapidPublicKey) {
      setStatusMsg(
        "Layanan notifikasi perangkat sedang dalam pemeliharaan. Silakan coba lagi nanti."
      );
      return;
    }

    setBusy(true);
    setStatusMsg(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatusMsg(
          "Izin notifikasi ditolak browser. Aktifkan izin notifikasi pada pengaturan browser Anda."
        );
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const appServerKey = urlBase64ToUint8Array(vapidPublicKey);
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey.buffer as ArrayBuffer,
      });

      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error("Subscription browser tidak lengkap.");
      }

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan langganan.");
      }

      setSubscribed(true);
      const msg =
        "Notifikasi pengingat H-3 jatuh tempo berhasil diaktifkan di perangkat ini!";
      setStatusMsg(msg);
      toast.success("Notifikasi H-3 aktif", msg);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal mengaktifkan Web Push (pastikan build production/HTTPS aktif).";
      setStatusMsg(msg);
      toast.error("Gagal mengaktifkan notifikasi", msg);
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    const ok = await confirm({
      title: "Nonaktifkan Notifikasi H-3?",
      description:
        "Anda tidak akan menerima pengingat jatuh tempo termin vendor di perangkat ini sampai diaktifkan kembali.",
      confirmLabel: "Ya, Nonaktifkan",
      variant: "destructive",
    });
    if (!ok) return;

    setBusy(true);
    setStatusMsg(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }
      setSubscribed(false);
      setStatusMsg("Pengingat notifikasi perangkat ini dinonaktifkan.");
      toast.success("Notifikasi dinonaktifkan");
    } catch {
      setStatusMsg("Gagal menonaktifkan notifikasi.");
      toast.error("Gagal menonaktifkan notifikasi");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="rounded-3xl border-sage/12 bg-white shadow-card">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base inline-flex items-center gap-2">
            <Bell className="h-4.5 w-4.5 shrink-0 text-terracotta" />
            <span>Notifikasi Jatuh Tempo Vendor (H-3)</span>
          </CardTitle>
          {PUSH_FEATURE_IN_DEVELOPMENT ? (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              <Clock className="h-3 w-3 shrink-0" />
              Dalam Pengembangan
            </span>
          ) : (
            <Badge variant={subscribed ? "default" : "outline"}>
              {subscribed ? "Aktif" : "Nonaktif"}
            </Badge>
          )}
        </div>
        <CardDescription>
          Terima pengingat otomatis H-3 sebelum tanggal jatuh tempo termin DP
          atau pelunasan vendor langsung di HP Anda.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {PUSH_FEATURE_IN_DEVELOPMENT ? (
          <div className="space-y-3">
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-950 leading-relaxed space-y-1.5">
              <p className="font-semibold">
                Fitur Push Notification otomatis H-3 sedang dalam tahap
                pengembangan.
              </p>
              <p className="text-amber-900/85">
                Sementara itu, Anda tetap bisa menambahkan pengingat jatuh tempo
                sekali klik ke{" "}
                <strong>Google Calendar, Apple Calendar (.ics)</strong>, atau{" "}
                <strong>WhatsApp</strong> langsung dari setiap jadwal termin di
                menu Vendor atau Beranda.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled
                className="w-full sm:w-auto"
              >
                <Clock className="h-3.5 w-3.5" />
                Segera Hadir
              </Button>
              <Button
                asChild
                variant="sage"
                size="sm"
                className="w-full sm:w-auto"
              >
                <Link href="/vendors">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Atur Pengingat di Jadwal Termin
                </Link>
              </Button>
            </div>
          </div>
        ) : !supported ? (
          <p className="text-xs text-sage-600">
            Browser ini belum mendukung Web Push API (di iOS, install NikahPlan
            ke Layar Utama terlebih dahulu).
          </p>
        ) : subscribed ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={handleDisable}
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <BellOff className="h-3.5 w-3.5" />
            )}
            Nonaktifkan di Perangkat Ini
          </Button>
        ) : (
          <Button
            type="button"
            variant="sage"
            size="sm"
            disabled={busy}
            onClick={handleEnable}
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Bell className="h-3.5 w-3.5" />
            )}
            Aktifkan Pengingat H-3
          </Button>
        )}

        {statusMsg && (
          <p className="text-xs font-medium text-sage-700">{statusMsg}</p>
        )}
      </CardContent>
    </Card>
  );
}
