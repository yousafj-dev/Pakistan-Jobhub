import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const metadata: Metadata = { title: "Admin Dashboard" };

/**
 * Admin Dashboard — Phase 6. A client component because the session
 * lives in the browser; the admin gate inside it redirects
 * signed-out visitors to /login and shows a plain note to non-admin
 * accounts. All counts are real database rows.
 */
export default function AdminDashboardPage() {
  return <AdminDashboard />;
}
