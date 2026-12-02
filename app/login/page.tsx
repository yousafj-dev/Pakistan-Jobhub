import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Login" };

/**
 * Phase 1 skeleton — the form is visual only. Real authentication
 * (Supabase Auth with email verification) arrives in Phase 3.
 */
export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="section-title text-center">Login</h1>
      <div className="job-card mt-8">
        <form className="space-y-4">
          <div>
            <label htmlFor="email" className="text-sm font-semibold text-navy-900">
              Email
            </label>
            <input id="email" name="email" type="email" autoComplete="email" className="input-field mt-2" />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-semibold text-navy-900">
              Password
            </label>
            <input id="password" name="password" type="password" autoComplete="current-password" className="input-field mt-2" />
          </div>
          <button type="submit" className="btn-primary w-full">
            Login
          </button>
        </form>
        <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-center text-xs text-slate-500">
          Accounts are not open yet — login launches in Phase 3.
        </p>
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
