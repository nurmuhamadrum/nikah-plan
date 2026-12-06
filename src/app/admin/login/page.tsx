import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminLoginClient } from "./admin-login-client";

export const metadata: Metadata = {
  title: "Admin Login — NikahPlan Console",
  description:
    "Portal login khusus Administrator NikahPlan untuk mengelola harga, promo, konten, CS tiket, dan analitik user.",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const auth = await requireAdminSession();
  if (auth.authorized) {
    redirect("/admin");
  }

  return <AdminLoginClient />;
}
