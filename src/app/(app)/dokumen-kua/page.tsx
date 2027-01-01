import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfileAndWorkspace } from "@/lib/workspace-server";
import { DokumenKuaClient } from "./dokumen-kua-client";

export const metadata: Metadata = {
  title: "Dokumen KUA & Legal — NikahPlan",
  description:
    "Pantau kelengkapan surat pengantar RT/RW, N1-N4, imunisasi TT, hingga pendaftaran SIMKAH KUA untuk kedua mempelai.",
};

export default async function DokumenKuaPage() {
  const supabase = await createClient();
  const { profile, bundle } =
    await getAuthenticatedProfileAndWorkspace(supabase);

  if (!profile) redirect("/login?next=/dokumen-kua");
  if (!profile.has_paid) redirect("/checkout");
  if (!bundle) redirect("/onboarding");

  return (
    <DokumenKuaClient
      initialBundle={bundle}
      actorName={profile.full_name || "Pasangan"}
    />
  );
}
