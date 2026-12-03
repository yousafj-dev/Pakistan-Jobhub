import type { Metadata } from "next";
import ProfileForm from "@/components/ProfileForm";

export const metadata: Metadata = { title: "My Profile" };

/**
 * My Profile — Phase 4. The form is a client component because the
 * session lives in the browser; signed-out visitors are redirected
 * to /login by the form component itself.
 */
export default function ProfilePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">My Profile</h1>
      <p className="mt-2 text-slate-600">
        Keep your details and CV up to date — employers see them when you
        apply for a job.
      </p>
      <ProfileForm />
    </main>
  );
}
