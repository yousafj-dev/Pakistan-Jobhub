import type { Metadata } from "next";
import AdminReports from "@/components/admin/AdminReports";

export const metadata: Metadata = { title: "Reports | Admin" };

/**
 * Reports moderation — Phase 6. Client component behind the admin
 * gate: move reports through their statuses, with an audit trail.
 */
export default function AdminReportsPage() {
  return <AdminReports />;
}
