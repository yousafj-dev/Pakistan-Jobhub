import type { Metadata } from "next";
import AdminUsers from "@/components/admin/AdminUsers";

export const metadata: Metadata = { title: "Users | Admin" };

/**
 * Users list — Phase 6. Read-only list of registered accounts,
 * behind the admin gate.
 */
export default function AdminUsersPage() {
  return <AdminUsers />;
}
