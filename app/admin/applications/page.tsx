import type { Metadata } from "next";
import AdminApplications from "@/components/admin/AdminApplications";

export const metadata: Metadata = { title: "Applications | Admin" };

/**
 * Applications overview — Phase 6. Read-only list of the most
 * recent applications across all jobs, behind the admin gate.
 */
export default function AdminApplicationsPage() {
  return <AdminApplications />;
}
