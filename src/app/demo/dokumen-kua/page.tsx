"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { DokumenKuaClient } from "@/app/(app)/dokumen-kua/dokumen-kua-client";

export default function DemoDokumenKuaPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);
  return <DokumenKuaClient initialBundle={initialBundle} actorName="Dimas & Nadya" />;
}
