import type { Metadata } from "next";
import MyApplicationsList from "@/components/MyApplicationsList";

export const metadata: Metadata = { title: "My Applications" };

/**
 * My Applications — Phase 4. The list is a client component because
 * the session lives in the browser; signed-out visitors are
 * redirected to /login by the list component itself.
 */
export default function MyApplicationsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12">
      <h1 className="section-title">My Applications</h1>
      <p className="mt-2 text-slate-600">
        Every job you have applied to, with its current status.
      </p>
      <MyApplicationsList />
    </main>
  );
}
