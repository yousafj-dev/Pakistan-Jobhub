import type { Metadata } from "next";
import AdminJobs from "@/components/admin/AdminJobs";

export const metadata: Metadata = { title: "Jobs Moderation | Admin" };

/**
 * Jobs moderation queue — Phase 6. Client component behind the
 * admin gate: approve / reject / pause / close with an audit trail.
 */
export default function AdminJobsPage() {
  return <AdminJobs />;
}
