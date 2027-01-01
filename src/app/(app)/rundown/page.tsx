import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfileAndWorkspace } from "@/lib/workspace-server";
import { RundownClient } from "./rundown-client";

export const metadata: Metadata = {
  title: "Rundown Acara — NikahPlan",
  description:
    "Susun jadwal detail persiapan, akad nikah, dan resepsi lengkap dengan PIC vendor lalu bagikan ke WhatsApp.",
};

export default async function RundownPage() {
  const supabase = await createClient();
  const { profile, bundle } =
    await getAuthenticatedProfileAndWorkspace(supabase);

  if (!profile) redirect("/login?next=/rundown");
  if (!profile.has_paid) redirect("/checkout");
  if (!bundle) redirect("/onboarding");

  return (
    <RundownClient
      initialBundle={bundle}
      actorName={profile.full_name || "Pasangan"}
    />
  );
}
