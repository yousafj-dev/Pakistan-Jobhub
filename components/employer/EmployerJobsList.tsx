"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import type { EmployerRow } from "@/lib/employer";
import EmployerGate from "@/components/employer/EmployerGate";
import JobStatusPill from "@/components/JobStatusPill";

interface EmployerJob {
  id: string;
  title: string;
  status: string;
  views: number;
  city: string;
  job_type: string;
  created_at: string;
  applicants: number;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function JobsListInner({ employer }: { employer: EmployerRow | null }) {
  const [jobs, setJobs] = useState<EmployerJob[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!employer) {
      setJobs([]);
      return;
    }
    (async () => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("jobs")
        .select("id, title, status, views, city, job_type, created_at")
        .eq("employer_id", employer.id)
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) {
        setLoadError("Could not load your jobs. Please try again.");
        setJobs([]);
        return;
      }
      const rows = (data ?? []) as Omit<EmployerJob, "applicants">[];

      // Applicant counts per job, from the applications this employer
      // is allowed to read (their own jobs).
      const counts = new Map<string, number>();
      if (rows.length) {
        const { data: apps } = await supabase
          .from("applications")
          .select("job_id")
          .in(
            "job_id",
            rows.map((r) => r.id),
          );
        if (!active) return;
        for (const app of (apps ?? []) as { job_id: string }[]) {
          counts.set(app.job_id, (counts.get(app.job_id) ?? 0) + 1);
        }
      }

      setJobs(rows.map((r) => ({ ...r, applicants: counts.get(r.id) ?? 0 })));
    })();
    return () => {
      active = false;
    };
  }, [employer]);

  async function changeStatus(job: EmployerJob, status: string) {
    if (status === "closed") {
      const ok = window.confirm(
        `Close "${job.title}"? It will stop appearing to job seekers and cannot be reopened from here.`,
      );
      if (!ok) return;
    }
    setActionError(null);
    setActingId(job.id);
    const { error } = await getSupabase()
      .from("jobs")
      .update({ status })
      .eq("id", job.id);
    setActingId(null);
    if (error) {
      setActionError(`Could not update "${job.title}": ${error.message}`);
      return;
    }
    setJobs((prev) =>
      (prev ?? []).map((j) => (j.id === job.id ? { ...j, status } : j)),
    );
  }

  if (!employer) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-slate-600">
          Create your company profile first
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          Jobs are posted under a company, so your company profile has
          to exist before you can post or manage jobs.
        </p>
        <Link href="/employer/company" className="btn-accent mt-5">
          Create Company Profile
        </Link>
      </div>
    );
  }

  if (jobs === null) {
    return (
      <div className="empty-state mt-8">
        <p>Loading your jobs…</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-rose-600">{loadError}</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-slate-600">
          You have not posted any jobs yet.
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          Post your first job and it will go to an admin for review
          before it appears on the public site.
        </p>
        <Link href="/employer/jobs/new" className="btn-accent mt-5">
          Post a Job
        </Link>
      </div>
    );
  }

  const actionBtn =
    "rounded-lg border border-navy-300 px-3.5 py-1.5 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white disabled:opacity-60";

  return (
    <div className="mt-8">
      {actionError ? (
        <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {actionError}
        </p>
      ) : null}
      <ul className="space-y-4">
        {jobs.map((job) => (
          <li
            key={job.id}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy-100"
          >
            <div className="flex flex-wrap items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-navy-950">
                  {job.title}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {job.city} • {job.job_type} • Posted{" "}
                  {formatDate(job.created_at)}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {job.views} views • {job.applicants}{" "}
                  {job.applicants === 1 ? "applicant" : "applicants"}
                </p>
              </div>
              <JobStatusPill status={job.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link href={`/employer/jobs/${job.id}/edit`} className={actionBtn}>
                Edit
              </Link>
              <Link
                href={`/employer/jobs/${job.id}/applicants`}
                className={actionBtn}
              >
                Applicants ({job.applicants})
              </Link>
              {job.status === "approved" ? (
                <button
                  type="button"
                  className={actionBtn}
                  disabled={actingId === job.id}
                  onClick={() => changeStatus(job, "paused")}
                >
                  Pause
                </button>
              ) : null}
              {job.status === "paused" ? (
                <button
                  type="button"
                  className={actionBtn}
                  disabled={actingId === job.id}
                  onClick={() => changeStatus(job, "approved")}
                >
                  Resume
                </button>
              ) : null}
              {job.status !== "closed" && job.status !== "expired" ? (
                <button
                  type="button"
                  className="rounded-lg border border-rose-300 px-3.5 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-60"
                  disabled={actingId === job.id}
                  onClick={() => changeStatus(job, "closed")}
                >
                  Close
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The employer's own job list — Phase 5. */
export default function EmployerJobsList() {
  return (
    <EmployerGate>
      {({ employer }) => <JobsListInner employer={employer} />}
    </EmployerGate>
  );
}
