import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfileAndWorkspace } from "@/lib/workspace-server";
import { SeserahanClient } from "./seserahan-client";

export const metadata: Metadata = {
  title: "Seserahan & Hadiah — NikahPlan",
  description:
    "Catat daftar mahar, seserahan, angsul-angsul, nomor box hias, dan estimasi hingga realisasi biayanya.",
};

export default async function SeserahanPage() {
  const supabase = await createClient();
  const { profile, bundle } =
    await getAuthenticatedProfileAndWorkspace(supabase);

  if (!profile) redirect("/login?next=/seserahan");
  if (!profile.has_paid) redirect("/checkout");
  if (!bundle) redirect("/onboarding");

  return (
    <SeserahanClient
      initialBundle={bundle}
      actorName={profile.full_name || "Pasangan"}
    />
  );
}
