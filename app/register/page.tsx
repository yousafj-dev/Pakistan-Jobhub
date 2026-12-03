import type { Metadata } from "next";
import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = { title: "Register" };

/**
 * Register — Phase 3. Real registration via Supabase Auth for job
 * seekers and employers, with separate roles stored on the profile;
 * the form itself is the RegisterForm client component.
 */
export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="section-title text-center">Create an Account</h1>
      <div className="job-card mt-8">
        <RegisterForm />
        <p className="mt-4 rounded-lg bg-navy-50 px-3 py-2 text-center text-sm font-medium text-slate-600">
          Registering and applying will always be free for job seekers.
        </p>
        <p className="mt-4 text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-navy-700 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
