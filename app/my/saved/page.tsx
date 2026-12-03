import type { Metadata } from "next";
import SavedJobsList from "@/components/SavedJobsList";

export const metadata: Metadata = { title: "Saved Jobs" };

/**
 * Saved Jobs — Phase 4. The list is a client component because the
 * session lives in the browser; signed-out visitors are redirected
 * to /login by the list component itself.
 */
export default function SavedJobsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12">
      <h1 className="section-title">Saved Jobs</h1>
      <p className="mt-2 text-slate-600">
        Jobs you bookmarked to look at again.
      </p>
      <SavedJobsList />
    </main>
  );
}
