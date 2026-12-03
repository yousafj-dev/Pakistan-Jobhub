"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { ensureProfile, type UserRole } from "@/lib/profile";

/**
 * Registration form — Phase 3, wired to Supabase Auth.
 * Creates the auth user (full name + role ride along in the user
 * metadata), then creates the public.profiles row. When email
 * confirmation is required, signUp returns no session and the profile
 * row is created on the first confirmed login instead (see
 * lib/profile.ts) — the user is told plainly to check their email.
 */
export default function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("candidate");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = getSupabase();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim(), role },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setSubmitting(false);
      return;
    }

    if (!data.session) {
      // Email confirmation is on: no session until the user clicks the
      // link in their inbox. Do not pretend the account is ready.
      setConfirmSent(true);
      setSubmitting(false);
      return;
    }

    if (data.user) {
      await ensureProfile(data.user);
    }
    router.push("/");
    router.refresh();
  }

  if (confirmSent) {
    return (
      <div className="rounded-lg bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-900 ring-1 ring-emerald-200">
        <p className="font-semibold">Check your email to confirm your account.</p>
        <p className="mt-1">
          We sent a confirmation link to {email.trim()}. Click it, then log
          in — your account will be ready to use.
        </p>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="account-type" className="text-sm font-semibold text-navy-900">
          I am a
        </label>
        <select
          id="account-type"
          name="account-type"
          className="input-field mt-2"
          value={role}
          onChange={(event) => setRole(event.target.value as UserRole)}
        >
          <option value="candidate">Job Seeker</option>
          <option value="employer">Employer / Company</option>
        </select>
      </div>
      <div>
        <label htmlFor="name" className="text-sm font-semibold text-navy-900">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className="input-field mt-2"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
        />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-semibold text-navy-900">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="input-field mt-2"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-semibold text-navy-900">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          className="input-field mt-2"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn-accent w-full" disabled={submitting}>
        {submitting ? "Creating account…" : "Register"}
      </button>
    </form>
  );
}
