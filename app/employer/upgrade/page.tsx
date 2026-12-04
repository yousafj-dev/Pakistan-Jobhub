import type { Metadata } from "next";
import EmployerUpgrade from "@/components/employer/EmployerUpgrade";

export const metadata: Metadata = { title: "Upgrade Your Plan" };

/**
 * Upgrade Your Plan — Phase 7. Manual payment flow: the employer
 * sends the plan price by JazzCash/Easypaisa and submits the
 * transaction reference; an admin verifies it before activation.
 * The employer gate inside redirects signed-out visitors to /login
 * and shows a plain note to non-employer accounts.
 */
export default function EmployerUpgradePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Upgrade Your Plan</h1>
      <p className="mt-2 text-slate-600">
        Paid plans last 30 days and let you run more active jobs —
        Featured and Premium also show your live jobs as Featured.
      </p>
      <EmployerUpgrade />
    </main>
  );
}
