import type { Metadata } from "next";
import AdminMessages from "@/components/admin/AdminMessages";

export const metadata: Metadata = { title: "Messages | Admin" };

/**
 * Contact messages inbox — Phase 8. Client component behind the
 * admin gate: read contact-form messages and move them through
 * new → read → replied, with an audit trail.
 */
export default function AdminMessagesPage() {
  return <AdminMessages />;
}
