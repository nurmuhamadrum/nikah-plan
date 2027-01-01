import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfileAndWorkspace } from "@/lib/workspace-server";
import { ChecklistClient } from "./checklist-client";

export const metadata: Metadata = {
  title: "Checklist & Timeline — NikahPlan",
  description:
    "Panduan timeline persiapan pernikahan dari H-12 bulan hingga pasca nikah lengkap dengan penanggung jawab dan prioritas.",
};

export default async function ChecklistPage() {
  const supabase = await createClient();
  const { profile, bundle } =
    await getAuthenticatedProfileAndWorkspace(supabase);

  if (!profile) redirect("/login?next=/checklist");
  if (!profile.has_paid) redirect("/checkout");
  if (!bundle) redirect("/onboarding");

  return (
    <ChecklistClient
      initialBundle={bundle}
      actorName={profile.full_name || "Pasangan"}
    />
  );
}
