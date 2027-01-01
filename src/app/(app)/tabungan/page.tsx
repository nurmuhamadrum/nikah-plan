import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfileAndWorkspace } from "@/lib/workspace-server";
import { TabunganClient } from "./tabungan-client";

export const metadata: Metadata = {
  title: "Tabungan Bersama — NikahPlan",
  description:
    "Pantau target tabungan bulanan, porsi kontribusi pasangan, dan proyeksi arus kas menuju hari pernikahan.",
};

export default async function TabunganPage() {
  const supabase = await createClient();
  const { profile, bundle } =
    await getAuthenticatedProfileAndWorkspace(supabase);

  if (!profile) redirect("/login?next=/tabungan");
  if (!profile.has_paid) redirect("/checkout");
  if (!bundle) redirect("/onboarding");

  return (
    <TabunganClient
      initialBundle={bundle}
      actorName={profile.full_name || "Pasangan"}
    />
  );
}
