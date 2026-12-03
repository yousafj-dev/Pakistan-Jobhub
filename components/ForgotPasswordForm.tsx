"use client";

import { useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

/**
 * Forgot password form — asks Supabase Auth to email a recovery link.
 * The link lands on /reset-password, where the new password is set.
 * The success message is deliberately the same whether or not an
 * account exists for the email, so the form never reveals which
 * emails are registered.
 */
export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = getSupabase();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: "https://pakistan-jobhub.vercel.app/reset-password",
      },
    );

    if (resetError) {
      setError(resetError.message);
      setSubmitting(false);
      return;
    }

    setSent(true);
    setSubmitting(false);
  }

  if (sent) {
    return (
      <div className="rounded-lg bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-900 ring-1 ring-emerald-200">
        <p className="font-semibold">Reset link sent — check your inbox.</p>
        <p className="mt-1">
          If an account exists for this email, a reset link has been sent.
          Open it to choose a new password. The link expires after a while,
          so use it soon.
        </p>
        <p className="mt-3">
          <Link
            href="/login"
            className="font-semibold text-navy-700 hover:underline"
          >
            Back to login
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <p className="text-sm text-slate-600">
        Enter the email you registered with and we will send you a link to
        reset your password.
      </p>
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
      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
