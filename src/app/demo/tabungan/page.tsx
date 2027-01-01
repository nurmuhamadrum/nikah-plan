"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { TabunganClient } from "@/app/(app)/tabungan/tabungan-client";

export default function DemoTabunganPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);
  return <TabunganClient initialBundle={initialBundle} actorName="Dimas & Nadya" />;
}
