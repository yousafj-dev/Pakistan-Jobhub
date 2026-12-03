import type { Metadata } from "next";
import Link from "next/link";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot Password" };

/**
 * Forgot password — requests a Supabase Auth recovery email. The
 * email link lands on /reset-password, where the new password is set.
 */
export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="section-title text-center">Forgot Password</h1>
      <div className="job-card mt-8">
        <ForgotPasswordForm />
        <p className="mt-4 text-center text-sm text-slate-600">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-navy-700 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </main>
  );
}
