"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import JobStatusPill from "@/components/JobStatusPill";
import { formatAdminDate, writeAuditLog } from "@/lib/admin";

/**
 * Jobs moderation queue — Phase 6.
 *
 * Lists every job (an admin can read all statuses under RLS) with
 * status filter tabs. Approve / Reject / Pause / Resume / Close are
 * plain status updates on the jobs row; each one also writes an
 * admin_audit_logs row so the panel keeps a record of who changed
 * what. Job details expand inline (description, requirements,
 * salary, deadline) so a decision never needs the public page.
 */

interface AdminJobRow {
  id: string;
  title: string;
  description: string;
  responsibilities: string | null;
  requirements: string | null;
  city: string;
  province: string | null;
  category_slug: string;
  job_type: string;
  arrangement: string | null;
  experience: string | null;
  education: string | null;
  salary_min: number | null;
  salary_max: number | null;
  status: string;
  deadline: string | null;
  views: number;
  created_at: string;
  employers: { company_name: string } | null;
}

const JOB_COLUMNS =
  "id, title, description, responsibilities, requirements, city, province, " +
  "category_slug, job_type, arrangement, experience, education, salary_min, " +
  "salary_max, status, deadline, views, created_at, employers(company_name)";

const TABS: { key: string; label: string }[] = [
  { key: "pending_review", label: "Pending Review" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "paused", label: "Paused" },
  { key: "closed", label: "Closed" },
  { key: "all", label: "All" },
];

function salaryLabel(job: AdminJobRow): string {
  if (job.salary_min == null && job.salary_max == null) {
    return "Salary not stated";
  }
  const fmt = (n: number) => `PKR ${n.toLocaleString("en-PK")}`;
  if (job.salary_min != null && job.salary_max != null) {
    return `${fmt(job.salary_min)} – ${fmt(job.salary_max)} / month`;
  }
  return `${fmt((job.salary_min ?? job.salary_max) as number)} / month`;
}

export default function AdminJobs() {
  return (
    <AdminShell active="jobs" title="Jobs Moderation">
      {({ user }) => <JobsInner adminId={user.id} />}
    </AdminShell>
  );
}

function JobsInner({ adminId }: { adminId: string }) {
  const [jobs, setJobs] = useState<AdminJobRow[] | null>(null);
  const [tab, setTab] = useState("pending_review");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: queryError } = await getSupabase()
      .from("jobs")
      .select(JOB_COLUMNS)
      .order("created_at", { ascending: false })
      .limit(200);
    if (queryError) {
      setError(queryError.message);
      setJobs([]);
      return;
    }
    setJobs((data ?? []) as unknown as AdminJobRow[]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(job: AdminJobRow, next: string, action: string) {
    setBusyId(job.id);
    setNotice(null);
    setError(null);
    const supabase = getSupabase();
    const { error: updateError } = await supabase
      .from("jobs")
      .update({ status: next })
      .eq("id", job.id);
    if (updateError) {
      setError(`Could not update “${job.title}”: ${updateError.message}`);
      setBusyId(null);
      return;
    }
    const audit = await writeAuditLog(adminId, action, "job", job.id, {
      title: job.title,
      from: job.status,
      to: next,
    });
    setJobs((prev) =>
      (prev ?? []).map((j) => (j.id === job.id ? { ...j, status: next } : j)),
    );
    setNotice(
      audit.error
        ? `“${job.title}” updated, but the audit log entry failed: ${audit.error}`
        : `“${job.title}” is now ${next.replace("_", " ")}.`,
    );
    setBusyId(null);
  }

  const visible =
    jobs == null
      ? null
      : tab === "all"
        ? jobs
        : jobs.filter((j) => j.status === tab);
  const countFor = (key: string) =>
    key === "all"
      ? (jobs ?? []).length
      : (jobs ?? []).filter((j) => j.status === key).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const isActive = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              aria-pressed={isActive}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-violet-600 text-white shadow-sm"
                  : "bg-white text-slate-600 ring-1 ring-violet-100 hover:bg-violet-50 hover:text-violet-700"
              }`}
            >
              {t.label} ({countFor(t.key)})
            </button>
          );
        })}
      </div>

      {notice ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      <section className="overflow-hidden rounded-2xl bg-white shadow ring-1 ring-violet-100">
        {visible == null ? (
          <p className="p-6 text-slate-500">Loading jobs…</p>
        ) : visible.length === 0 ? (
          <p className="p-6 text-slate-500">
            {tab === "pending_review"
              ? "No jobs are waiting for review. When an employer submits a job, it will appear here for approval."
              : "No jobs with this status yet."}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((job) => {
              const expanded = expandedId === job.id;
              const busy = busyId === job.id;
              return (
                <li key={job.id} className="p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-navy-950">{job.title}</p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {job.employers?.company_name ?? "Unknown company"} •{" "}
                        {job.city}
                        {job.province ? `, ${job.province}` : ""} • Posted{" "}
                        {formatAdminDate(job.created_at)} • {job.views} views
                      </p>
                    </div>
                    <JobStatusPill status={job.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.status === "pending_review" ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            changeStatus(job, "approved", "job.approve")
                          }
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            changeStatus(job, "rejected", "job.reject")
                          }
                          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    ) : null}
                    {job.status === "approved" ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            changeStatus(job, "paused", "job.pause")
                          }
                          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50"
                        >
                          Pause
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            changeStatus(job, "closed", "job.close")
                          }
                          className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
                        >
                          Close
                        </button>
                      </>
                    ) : null}
                    {job.status === "paused" ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            changeStatus(job, "approved", "job.resume")
                          }
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Resume
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            changeStatus(job, "closed", "job.close")
                          }
                          className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
                        >
                          Close
                        </button>
                      </>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : job.id)}
                      aria-expanded={expanded}
                      className="rounded-lg border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                    >
                      {expanded ? "Hide details" : "View details"}
                    </button>
                  </div>

                  {expanded ? (
                    <div className="mt-4 space-y-3 rounded-xl bg-[#faf9ff] p-4 text-[15px] leading-relaxed text-slate-700 ring-1 ring-violet-100">
                      <p>
                        <span className="font-bold text-navy-950">Type:</span>{" "}
                        {job.job_type}
                        {job.arrangement ? ` • ${job.arrangement}` : ""}
                        {job.experience ? ` • ${job.experience}` : ""}
                        {job.education ? ` • ${job.education}` : ""}
                      </p>
                      <p>
                        <span className="font-bold text-navy-950">Salary:</span>{" "}
                        {salaryLabel(job)}
                      </p>
                      <p>
                        <span className="font-bold text-navy-950">Deadline:</span>{" "}
                        {job.deadline ? formatAdminDate(job.deadline) : "Not set"}
                      </p>
                      <div>
                        <p className="font-bold text-navy-950">Description</p>
                        <p className="mt-1 whitespace-pre-line">{job.description}</p>
                      </div>
                      {job.responsibilities ? (
                        <div>
                          <p className="font-bold text-navy-950">Responsibilities</p>
                          <p className="mt-1 whitespace-pre-line">
                            {job.responsibilities}
                          </p>
                        </div>
                      ) : null}
                      {job.requirements ? (
                        <div>
                          <p className="font-bold text-navy-950">Requirements</p>
                          <p className="mt-1 whitespace-pre-line">{job.requirements}</p>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
