"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { RundownClient } from "@/app/(app)/rundown/rundown-client";

export default function DemoRundownPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);
  return <RundownClient initialBundle={initialBundle} actorName="Dimas & Nadya" />;
}
