import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Register" };

/**
 * Phase 1 skeleton — the form is visual only. Real registration for
 * job seekers and employers (with email verification and separate
 * roles) arrives in Phase 3.
 */
export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="section-title text-center">Create an Account</h1>
      <div className="job-card mt-8">
        <form className="space-y-4">
          <div>
            <label htmlFor="account-type" className="text-sm font-semibold text-navy-900">
              I am a
            </label>
            <select id="account-type" name="account-type" className="input-field mt-2" defaultValue="candidate">
              <option value="candidate">Job Seeker</option>
              <option value="employer">Employer / Company</option>
            </select>
          </div>
          <div>
            <label htmlFor="name" className="text-sm font-semibold text-navy-900">
              Full name
            </label>
            <input id="name" name="name" type="text" autoComplete="name" className="input-field mt-2" />
          </div>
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
            <input id="password" name="password" type="password" autoComplete="new-password" className="input-field mt-2" />
          </div>
          <button type="submit" className="btn-accent w-full">
            Register
          </button>
        </form>
        <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-center text-xs text-slate-500">
          Registration is not open yet — accounts launch in Phase 3.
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
