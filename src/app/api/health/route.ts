import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { APP_VERSION } from "@/lib/app-version";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("pricing_plans")
      .select("id", { count: "exact", head: true });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      ok: true,
      service: "supabase",
      version: APP_VERSION,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[API health] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Supabase health check failed." },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
