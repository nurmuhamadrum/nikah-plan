import type { Metadata } from "next";
import { DEMO_WORKSPACE_ID } from "@/lib/demo-workspace";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "Demo Aplikasi Gratis — NikahPlan",
  description:
    "Coba langsung aplikasi NikahPlan asli tanpa daftar dan tanpa bayar: atur budget nikah, vendor, termin DP, 12 tema undangan digital, hingga angpao & honeymoon.",
};

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      demoMode={true}
      userName="Dimas & Nadya"
      workspaceId={DEMO_WORKSPACE_ID}
      workspacePlan="COMPLETE_PASS"
    >
      {children}
    </AppShell>
  );
}
