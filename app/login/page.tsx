import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Login" };

/**
 * Login — Phase 3. Real authentication via Supabase Auth
 * (email + password); the form itself is the LoginForm client
 * component.
 */
export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="section-title text-center">Login</h1>
      <div className="job-card mt-8">
        <LoginForm />
        <p className="mt-4 text-center text-sm text-slate-600">
          New here?{" "}
          <Link href="/register" className="font-semibold text-navy-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
