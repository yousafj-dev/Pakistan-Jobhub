"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

type Status = "checking" | "ready" | "invalid" | "done";

/**
 * Reset password form — the landing point of the recovery email link.
 * Supabase exchanges the code/tokens in the URL automatically
 * (detectSessionInUrl) and fires a PASSWORD_RECOVERY auth event; a
 * plain getSession() check covers links whose session is already
 * established. Only when a recovery session is present can the new
 * password be saved via updateUser. If nothing shows up shortly, the
 * link is treated as invalid or expired.
 */
export default function ResetPasswordForm() {
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    let settled = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        settled = true;
        setStatus("ready");
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        settled = true;
        setStatus("ready");
      }
    });

    const timer = setTimeout(() => {
      if (!settled) {
        setStatus("invalid");
      }
    }, 3000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("The two passwords do not match.");
      return;
    }

    setSubmitting(true);
    const supabase = getSupabase();
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      setError(updateError.message);
      setSubmitting(false);
      return;
    }

    // Sign out so the user logs in fresh with the new password.
    await supabase.auth.signOut();
    setStatus("done");
    setSubmitting(false);
  }

  if (status === "checking") {
    return (
      <p className="text-center text-sm text-slate-600">
        Checking your reset link…
      </p>
    );
  }

  if (status === "invalid") {
    return (
      <div className="rounded-lg bg-rose-50 px-4 py-3 text-center text-sm text-rose-700 ring-1 ring-rose-200">
        <p className="font-semibold">This reset link is invalid or has expired.</p>
        <p className="mt-1">
          Reset links can only be used once and do not stay valid for long.
        </p>
        <p className="mt-3">
          <Link
            href="/forgot-password"
            className="font-semibold text-navy-700 hover:underline"
          >
            Request a new reset link
          </Link>
        </p>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="rounded-lg bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-900 ring-1 ring-emerald-200">
        <p className="font-semibold">Your password has been changed.</p>
        <p className="mt-1">Log in with your new password to continue.</p>
        <p className="mt-3">
          <Link href="/login" className="btn-primary inline-block px-6">
            Go to login
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label
          htmlFor="new-password"
          className="text-sm font-semibold text-navy-900"
        >
          New password
        </label>
        <input
          id="new-password"
          name="new-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          className="input-field mt-2"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <div>
        <label
          htmlFor="confirm-password"
          className="text-sm font-semibold text-navy-900"
        >
          Confirm new password
        </label>
        <input
          id="confirm-password"
          name="confirm-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          className="input-field mt-2"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
      </div>
      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "Saving…" : "Set new password"}
      </button>
    </form>
  );
}
