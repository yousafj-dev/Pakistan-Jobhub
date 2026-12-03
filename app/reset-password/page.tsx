import type { Metadata } from "next";
import ResetPasswordForm from "@/components/ResetPasswordForm";

export const metadata: Metadata = { title: "Reset Password" };

/**
 * Reset password — the page the recovery email link points to
 * (Supabase redirectTo). The client component verifies the recovery
 * session from the URL before showing the new-password form.
 */
export default function ResetPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="section-title text-center">Reset Password</h1>
      <div className="job-card mt-8">
        <ResetPasswordForm />
      </div>
    </main>
  );
}
