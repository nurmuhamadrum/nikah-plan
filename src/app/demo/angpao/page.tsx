"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { AngpaoClient } from "@/app/(app)/angpao/angpao-client";

export default function DemoAngpaoPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);

  return <AngpaoClient initialBundle={initialBundle} />;
}
