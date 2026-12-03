"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import ApplicationStatusPill from "@/components/ApplicationStatusPill";

type PanelState =
  | { kind: "loading" }
  | { kind: "signedOut" }
  | { kind: "employer" }
  | { kind: "form" }
  | { kind: "applied"; status: string };

const HONESTY_LINE =
  "Applying is always free; never pay anyone for a job.";

/**
 * Apply panel on the job details page — Phase 4.
 *
 * Signed out: a prompt to sign in. Employer account: a plain note
 * that employers cannot apply. Candidate: an existing application for
 * this job shows its live status; otherwise a small form (optional
 * cover note) inserts into `applications`, whose insert policy only
 * allows candidate_id = the signed-in user.
 */
export default function ApplyPanel({ jobId }: { jobId: string }) {
  const [state, setState] = useState<PanelState>({ kind: "loading" });
  const [userId, setUserId] = useState<string | null>(null);
  const [coverNote, setCoverNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user ?? null;
      if (!user) {
        if (active) setState({ kind: "signedOut" });
        return;
      }
      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;
      if (profile?.role === "employer") {
        setState({ kind: "employer" });
        return;
      }

      const { data: application } = await supabase
        .from("applications")
        .select("status")
        .eq("job_id", jobId)
        .eq("candidate_id", user.id)
        .maybeSingle();
      if (!active) return;
      if (application) {
        setState({ kind: "applied", status: application.status });
      } else {
        setState({ kind: "form" });
      }
    })();
    return () => {
      active = false;
    };
  }, [jobId]);

  async function handleApply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId) return;
    setError(null);
    setSubmitting(true);

    const supabase = getSupabase();
    const { error: insertError } = await supabase.from("applications").insert({
      job_id: jobId,
      candidate_id: userId,
      cover_note: coverNote.trim() || null,
    });

    if (insertError) {
      // A duplicate (unique job_id + candidate_id) means the
      // application already exists — show its real status instead of
      // an error.
      const { data: existing } = await supabase
        .from("applications")
        .select("status")
        .eq("job_id", jobId)
        .eq("candidate_id", userId)
        .maybeSingle();
      setSubmitting(false);
      if (existing) {
        setState({ kind: "applied", status: existing.status });
      } else {
        setError(`Could not submit your application: ${insertError.message}`);
      }
      return;
    }

    setSubmitting(false);
    setState({ kind: "applied", status: "submitted" });
  }

  if (state.kind === "loading") {
    return <p className="text-slate-500">Checking how you can apply…</p>;
  }

  if (state.kind === "signedOut") {
    return (
      <div>
        <p>
          Sign in with a free job seeker account to apply for this job.
          Your application and its status will appear under My
          Applications.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link href="/login" className="btn-accent px-7 py-3 text-base">
            Sign In to Apply
          </Link>
          <p className="text-sm text-slate-500">
            New here?{" "}
            <Link
              href="/register"
              className="font-semibold text-navy-700 hover:underline"
            >
              Create a free account
            </Link>
            . {HONESTY_LINE}
          </p>
        </div>
      </div>
    );
  }

  if (state.kind === "employer") {
    return (
      <div>
        <p>
          You are signed in with an <strong>employer account</strong>.
          Employer accounts cannot apply for jobs — if you are looking
          for work, please register a separate job seeker account and
          apply with that.
        </p>
        <p className="mt-3 text-sm text-slate-500">{HONESTY_LINE}</p>
      </div>
    );
  }

  if (state.kind === "applied") {
    return (
      <div>
        <p className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-navy-900">
            You have applied for this job.
          </span>
          <span className="text-slate-600">Status:</span>
          <ApplicationStatusPill status={state.status} />
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Track it any time under{" "}
          <Link
            href="/my/applications"
            className="font-semibold text-navy-700 hover:underline"
          >
            My Applications
          </Link>
          . {HONESTY_LINE}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleApply}>
      <p>
        Apply with your profile and CV. You can add a short note for the
        employer if you like.
      </p>
      <div className="mt-4">
        <label
          htmlFor="coverNote"
          className="text-sm font-semibold text-navy-900"
        >
          Cover note (optional)
        </label>
        <textarea
          id="coverNote"
          rows={4}
          placeholder="A sentence or two about why you are a good fit for this job"
          className="input-field mt-2"
          value={coverNote}
          onChange={(e) => setCoverNote(e.target.value)}
        />
      </div>
      {error ? (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="btn-accent px-7 py-3 text-base"
          disabled={submitting}
        >
          {submitting ? "Applying…" : "Apply Now"}
        </button>
        <p className="text-sm text-slate-500">{HONESTY_LINE}</p>
      </div>
    </form>
  );
}
