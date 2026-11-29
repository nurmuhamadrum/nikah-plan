import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfileAndWorkspace } from "@/lib/workspace-server";
import { isUserAdmin } from "@/lib/admin-auth";
import {
  calculateUpgradePrice,
  getDynamicPricingPlans,
} from "@/lib/dynamic-config";
import { getAppUrl } from "@/lib/utils";
import { buildFallbackReferralCode } from "@/lib/referral";
import { SettingsClient } from "./settings-client";

export const metadata: Metadata = {
  title: "Profil & Pengaturan",
  description:
    "Kelola profil pasangan, tautan undangan workspace, dan pengaturan NikahPlan.",
};

export default async function SettingsPage() {
  const supabase = await createClient();
  const { profile, bundle } =
    await getAuthenticatedProfileAndWorkspace(supabase);

  if (!profile) redirect("/login?next=/settings");
  if (!profile.has_paid) redirect("/checkout");
  if (!bundle) redirect("/onboarding");

  // Jalankan query pendukung secara paralel untuk memangkas latency perpindahan tab
  const [membersRes, adminFlag, plans, referralRes] = await Promise.all([
    supabase
      .from("workspace_members")
      .select("user_id, role")
      .eq("workspace_id", bundle.workspace.id),
    isUserAdmin(profile.id, profile.email),
    getDynamicPricingPlans(),
    supabase
      .from("referral_redemptions")
      .select("id", { count: "exact", head: true })
      .eq("referrer_workspace_id", bundle.workspace.id)
      .eq("status", "COMPLETED"),
  ]);

  const memberRows = membersRes.data ?? [];
  const memberIds = memberRows.map((m) => m.user_id);
  const { data: memberProfiles } =
    memberIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name, email")
          .in("id", memberIds)
      : { data: [] };

  const profileMap = new Map(
    (memberProfiles ?? []).map((p) => [p.id, p])
  );

  const members = memberRows.map((m) => {
    const p = profileMap.get(m.user_id);
    return {
      full_name: p?.full_name || "Anggota",
      email: p?.email || "-",
      role: m.role,
    };
  });

  const appUrl = getAppUrl();
  const inviteUrl = `${appUrl}/join/${bundle.workspace.invite_code}`;
  const wsWithRef = bundle.workspace as typeof bundle.workspace & {
    referral_code?: string | null;
  };
  const referralCode =
    wsWithRef.referral_code || buildFallbackReferralCode(bundle.workspace.id);
  const referralUrl = `${appUrl}/checkout?ref=${encodeURIComponent(referralCode)}`;
  const referralCompletedCount = referralRes.error ? 0 : (referralRes.count ?? 0);
  const upgradePrice = calculateUpgradePrice(plans);

  return (
    <SettingsClient
      profile={profile}
      initialBundle={bundle}
      members={members}
      inviteUrl={inviteUrl}
      referralCode={referralCode}
      referralUrl={referralUrl}
      referralCompletedCount={referralCompletedCount}
      isAdmin={adminFlag}
      upgradePrice={upgradePrice}
    />
  );
}
