import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCachedAuthProfile } from "@/lib/workspace-server";
import type { PlanType } from "@/types/database";
import { AppShell } from "@/components/layout/app-shell";

/**
 * Shared Layout untuk seluruh halaman utama di dalam AppShell.
 * Dipertahankan tetap mounted oleh Next.js App Router saat berpindah tab.
 */
export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCachedAuthProfile();

  if (!profile) {
    redirect("/login");
  }

  if (!profile.has_paid) {
    redirect("/checkout");
  }

  let workspacePlan: PlanType | null = null;
  if (profile.active_workspace_id) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("workspaces")
      .select("plan")
      .eq("id", profile.active_workspace_id)
      .maybeSingle();
    workspacePlan = data?.plan ?? null;
  }

  return (
    <AppShell
      userName={profile.full_name}
      avatarUrl={profile.avatar_url}
      workspaceId={profile.active_workspace_id}
      workspacePlan={workspacePlan}
    >
      {children}
    </AppShell>
  );
}
