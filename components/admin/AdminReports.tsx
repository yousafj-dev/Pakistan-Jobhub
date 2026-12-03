"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import { formatAdminDate, writeAuditLog } from "@/lib/admin";

/**
 * Reports moderation — Phase 6.
 *
 * Every report filed against a job (or the platform generally),
 * newest first. The admin moves each report through its statuses
 * (open → reviewing → resolved / dismissed); the update runs under
 * the Phase 6 "reports admin update" policy, and each change writes
 * an audit log row. If that policy has not been run yet, the update
 * is refused by the database and the error is shown plainly.
 */

interface AdminReportRow {
  id: string;
  job_id: string | null;
  reporter_id: string | null;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
  jobs: { title: string } | null;
}

const REPORT_STATUSES = ["open", "reviewing", "resolved", "dismissed"] as const;

const STATUS_CLASSES: Record<string, string> = {
  open: "bg-rose-100 text-rose-800",
  reviewing: "bg-amber-100 text-amber-800",
  resolved: "bg-emerald-100 text-emerald-800",
  dismissed: "bg-slate-200 text-slate-600",
};

function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function AdminReports() {
  return (
    <AdminShell active="reports" title="Reports">
      {({ user }) => <ReportsInner adminId={user.id} />}
    </AdminShell>
  );
}

function ReportsInner({ adminId }: { adminId: string }) {
  const [reports, setReports] = useState<AdminReportRow[] | null>(null);
  const [reporterNames, setReporterNames] = useState<Map<string, string>>(
    new Map(),
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data, error: queryError } = await supabase
      .from("reports")
      .select("id, job_id, reporter_id, reason, details, status, created_at, jobs(title)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (queryError) {
      setError(queryError.message);
      setReports([]);
      return;
    }
    const rows = (data ?? []) as unknown as AdminReportRow[];
    setReports(rows);

    const reporterIds = [
      ...new Set(rows.map((r) => r.reporter_id).filter(Boolean)),
    ] as string[];
    if (reporterIds.length) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", reporterIds);
      const names = new Map<string, string>();
      for (const p of (profiles ?? []) as { id: string; full_name: string | null }[]) {
        if (p.full_name) names.set(p.id, p.full_name);
      }
      setReporterNames(names);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(report: AdminReportRow, next: string) {
    if (next === report.status) return;
    setBusyId(report.id);
    setNotice(null);
    setError(null);
    const { error: updateError } = await getSupabase()
      .from("reports")
      .update({ status: next })
      .eq("id", report.id);
    if (updateError) {
      setError(
        `Could not update this report: ${updateError.message} ` +
          "If this says the update was refused by row-level security, the Phase 6 SQL policy (docs/supabase-phase6-policies.sql) has not been run yet.",
      );
      setBusyId(null);
      return;
    }
    const audit = await writeAuditLog(adminId, "report.status", "report", report.id, {
      reason: report.reason,
      from: report.status,
      to: next,
    });
    setReports((prev) =>
      (prev ?? []).map((r) => (r.id === report.id ? { ...r, status: next } : r)),
    );
    setNotice(
      audit.error
        ? `Report updated, but the audit log entry failed: ${audit.error}`
        : `Report marked as ${next}.`,
    );
    setBusyId(null);
  }

  return (
    <div className="space-y-4">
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
        {reports == null ? (
          <p className="p-6 text-slate-500">Loading reports…</p>
        ) : reports.length === 0 ? (
          <p className="p-6 text-slate-500">
            No reports have been filed. When someone reports a job from
            its listing page, it will appear here for review.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {reports.map((report) => (
              <li key={report.id} className="p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-bold text-navy-950">
                      {report.reason}
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold ${STATUS_CLASSES[report.status] ?? STATUS_CLASSES.open}`}
                      >
                        {statusLabel(report.status)}
                      </span>
                    </p>
                    {report.details ? (
                      <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">
                        {report.details}
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-sm text-slate-500">
                      {report.job_id ? (
                        <>
                          About job:{" "}
                          {report.jobs?.title ? (
                            <Link
                              href="/admin/jobs"
                              className="font-semibold text-violet-700 underline"
                            >
                              {report.jobs.title}
                            </Link>
                          ) : (
                            "a removed job"
                          )}{" "}
                          •{" "}
                        </>
                      ) : null}
                      Reported by{" "}
                      {report.reporter_id
                        ? (reporterNames.get(report.reporter_id) ?? "a user")
                        : "an anonymous visitor"}{" "}
                      • {formatAdminDate(report.created_at)}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                    Status
                    <select
                      value={report.status}
                      disabled={busyId === report.id}
                      onChange={(e) => changeStatus(report, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
                    >
                      {REPORT_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {statusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
