"use client";

import { useMemo } from "react";
import {
  createDemoProfile,
  getDemoBundle,
} from "@/lib/demo-workspace";
import { DashboardClient } from "@/app/(app)/dashboard/dashboard-client";

export default function DemoDashboardPage() {
  const profile = useMemo(() => createDemoProfile(), []);
  const initialBundle = useMemo(() => getDemoBundle(), []);

  return <DashboardClient profile={profile} initialBundle={initialBundle} />;
}
