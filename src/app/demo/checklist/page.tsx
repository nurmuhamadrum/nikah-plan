"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { ChecklistClient } from "@/app/(app)/checklist/checklist-client";

export default function DemoChecklistPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);
  return <ChecklistClient initialBundle={initialBundle} actorName="Dimas & Nadya" />;
}
