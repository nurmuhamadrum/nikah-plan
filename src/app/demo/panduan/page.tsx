"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { PanduanClient } from "@/app/(app)/panduan/panduan-client";

export default function DemoPanduanPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);

  return <PanduanClient initialBundle={initialBundle} />;
}
