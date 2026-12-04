import type { Metadata } from "next";
import AdminPayments from "@/components/admin/AdminPayments";

export const metadata: Metadata = { title: "Payments | Admin" };

/**
 * Payment verification — Phase 7. Client component behind the
 * admin gate: verify employers' manual plan payments, approve to
 * activate the plan for 30 days, or reject.
 */
export default function AdminPaymentsPage() {
  return <AdminPayments />;
}
