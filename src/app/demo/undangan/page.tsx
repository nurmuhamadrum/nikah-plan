"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  createDemoRsvps,
  getDemoBundle,
  getDemoInvitation,
} from "@/lib/demo-workspace";
import { INVITATION_THEMES } from "@/lib/invitation-themes";
import type { InvitationTheme } from "@/types/database";
import { UndanganClient } from "@/app/(app)/undangan/undangan-client";

function DemoUndanganInner() {
  const searchParams = useSearchParams();
  const requestedTheme = searchParams.get("theme") as InvitationTheme | null;

  const bundle = useMemo(() => getDemoBundle(), []);
  const rsvps = useMemo(() => createDemoRsvps(), []);
  const invitation = useMemo(() => {
    const base = getDemoInvitation();
    if (requestedTheme && requestedTheme in INVITATION_THEMES) {
      return { ...base, theme: requestedTheme };
    }
    return base;
  }, [requestedTheme]);

  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://nikahplan.id";

  return (
    <UndanganClient
      workspace={bundle.workspace}
      initialInvitation={invitation}
      initialRsvps={rsvps}
      appUrl={appUrl}
      demoMode={true}
    />
  );
}

export default function DemoUndanganPage() {
  return (
    <Suspense fallback={null}>
      <DemoUndanganInner />
    </Suspense>
  );
}
