import type { Metadata } from "next";
import Link from "next/link";
import ApplicantsList from "@/components/employer/ApplicantsList";

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: "Applicants" };

/**
 * Applicants for one job — Phase 5. Review applications, move them
 * through the hiring stages and keep private notes per applicant.
 */
export default async function ApplicantsPage({ params }: { params: Params }) {
  const { id } = await params;
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12">
      <Link
        href="/employer/jobs"
        className="text-sm font-medium text-navy-700 hover:underline"
      >
        ← Back to My Jobs
      </Link>
      <h1 className="section-title mt-4">Applicants</h1>
      <ApplicantsList jobId={id} />
    </main>
  );
}
