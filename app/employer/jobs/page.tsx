import type { Metadata } from "next";
import Link from "next/link";
import EmployerJobsList from "@/components/employer/EmployerJobsList";

export const metadata: Metadata = { title: "My Jobs" };

/**
 * My Jobs (employer) — Phase 5. Every job the employer has posted,
 * with its live status, view and applicant counts, and the
 * edit / pause / resume / close actions.
 */
export default function EmployerJobsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="section-title">My Jobs</h1>
          <p className="mt-2 text-slate-600">
            Jobs you have posted, their review status and applicants.
          </p>
        </div>
        <Link href="/employer/jobs/new" className="btn-accent">
          Post a Job
        </Link>
      </div>
      <EmployerJobsList />
    </main>
  );
}
