"use client";

import { useMemo } from "react";
import { getDemoBundle } from "@/lib/demo-workspace";
import { VendorsClient } from "@/app/(app)/vendors/vendors-client";

export default function DemoVendorsPage() {
  const initialBundle = useMemo(() => getDemoBundle(), []);

  return <VendorsClient initialBundle={initialBundle} />;
}
