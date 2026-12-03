import type { Metadata } from "next";
import AdminCompanies from "@/components/admin/AdminCompanies";

export const metadata: Metadata = { title: "Companies | Admin" };

/**
 * Company verification — Phase 6. Client component behind the
 * admin gate: verify or unverify employers, with an audit trail.
 */
export default function AdminCompaniesPage() {
  return <AdminCompanies />;
}
