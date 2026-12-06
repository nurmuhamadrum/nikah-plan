import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";

/**
 * GET /api/admin/session
 * Memverifikasi apakah sesi saat ini adalah Administrator sah NikahPlan.
 */
export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { authorized: false, error: auth.error },
      { status: auth.status }
    );
  }

  return NextResponse.json({
    authorized: true,
    email: auth.email,
  });
}
