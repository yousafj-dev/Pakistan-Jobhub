import type { Metadata } from "next";
import EmployerDashboard from "@/components/employer/EmployerDashboard";

export const metadata: Metadata = { title: "Employer Dashboard" };

/**
 * Employer Dashboard — Phase 5. The dashboard is a client component
 * because the session lives in the browser; the employer gate inside
 * it redirects signed-out visitors to /login and shows a plain note
 * to non-employer accounts.
 */
export default function EmployerDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12">
      <h1 className="section-title">Employer Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Your company, your jobs and your applicants — all in one place.
      </p>
      <EmployerDashboard />
    </main>
  );
}
