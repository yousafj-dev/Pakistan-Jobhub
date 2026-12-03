import type { Metadata } from "next";
import JobForm from "@/components/employer/JobForm";

export const metadata: Metadata = { title: "Post a Job" };

/**
 * Post a Job — Phase 5. The shared JobForm in create mode; it asks
 * for a company profile first when the employer has not created one.
 */
export default function NewJobPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Post a Job</h1>
      <p className="mt-2 text-slate-600">
        Fill in the details below. Save a draft to keep working on it,
        or submit it for review — an admin checks every job before it
        goes live.
      </p>
      <JobForm />
    </main>
  );
}
