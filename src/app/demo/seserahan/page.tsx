"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { SeserahanClient } from "@/app/(app)/seserahan/seserahan-client";

export default function DemoSeserahanPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);
  return <SeserahanClient initialBundle={initialBundle} actorName="Dimas & Nadya" />;
}
