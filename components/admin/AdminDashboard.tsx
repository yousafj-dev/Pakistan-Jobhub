"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import { jobStatusMeta } from "@/lib/jobStatus";
import { formatAdminDate } from "@/lib/admin";

/**
 * Admin dashboard — Phase 6.
 *
 * Every number on this page is a real count from the database,
 * computed in the browser as the signed-in admin (Row Level
 * Security lets an admin read everything). Nothing is sampled or
 * estimated: an empty platform honestly shows zeros and empty
 * states. The donut is a plain SVG of jobs grouped by status; the
 * bar chart is applications per day over the last 14 days.
 */

interface DashboardData {
  totalUsers: number;
  totalJobs: number;
  pendingJobs: number;
  liveJobs: number;
  totalApplications: number;
  totalCompanies: number;
  openReports: number;
  jobsByStatus: { status: string; count: number }[];
  appsByDay: { label: string; count: number }[];
  attentionJobs: { id: string; title: string; company: string; created_at: string }[];
  attentionCompanies: { id: string; company_name: string; city: string | null }[];
  attentionReports: { id: string; reason: string; created_at: string }[];
}

const DONUT_COLORS: Record<string, string> = {
  approved: "#12b76a",
  pending_review: "#f79009",
  draft: "#98a2b3",
  rejected: "#f04438",
  paused: "#ee7109",
  closed: "#667085",
  expired: "#d0d5dd",
};

function StatCard({
  label,
  value,
  icon,
  iconClasses,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconClasses: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow ring-1 ring-violet-100">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-full ${iconClasses}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden
        >
          {icon}
        </svg>
      </span>
      <p className="mt-3 text-3xl font-extrabold text-navy-950">{value}</p>
      <p className="mt-0.5 text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}

function StatusDonut({
  data,
  total,
}: {
  data: { status: string; count: number }[];
  total: number;
}) {
  if (total === 0) {
    return (
      <p className="py-6 text-center text-sm text-slate-500">
        No jobs have been posted yet, so there is nothing to chart.
      </p>
    );
  }
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = data
    .filter((d) => d.count > 0)
    .map((d) => {
      const fraction = d.count / total;
      const seg = {
        ...d,
        dash: fraction * circumference,
        offset: -offset,
      };
      offset += fraction * circumference;
      return seg;
    });

  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" className="h-36 w-36 shrink-0" role="img" aria-label="Jobs by status">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#eaecf0" strokeWidth="16" />
        {segments.map((seg) => (
          <circle
            key={seg.status}
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={DONUT_COLORS[seg.status] ?? "#98a2b3"}
            strokeWidth="16"
            strokeDasharray={`${Math.max(seg.dash - 2, 0.5)} ${circumference}`}
            strokeDashoffset={seg.offset}
            transform="rotate(-90 70 70)"
          />
        ))}
        <text x="70" y="66" textAnchor="middle" className="fill-navy-950 text-xl font-extrabold">
          {total}
        </text>
        <text x="70" y="86" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
          jobs
        </text>
      </svg>
      <ul className="min-w-[10rem] flex-1 space-y-2">
        {data.map((d) => (
          <li key={d.status} className="flex items-center gap-2 text-sm">
            <span
              aria-hidden
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: DONUT_COLORS[d.status] ?? "#98a2b3" }}
            />
            <span className="flex-1 font-medium text-slate-600">
              {jobStatusMeta(d.status).label}
            </span>
            <span className="font-bold text-navy-950">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ApplicationsBars({ days }: { days: { label: string; count: number }[] }) {
  const max = Math.max(...days.map((d) => d.count), 0);
  if (max === 0) {
    return (
      <p className="py-6 text-center text-sm text-slate-500">
        No applications were submitted in the last 14 days.
      </p>
    );
  }
  return (
    <div>
      <div className="flex h-32 items-end gap-1.5" role="img" aria-label="Applications per day, last 14 days">
        {days.map((day, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[11px] font-bold text-navy-900">{day.count}</span>
            <div
              className="w-full rounded-t bg-gradient-to-t from-violet-600 to-violet-400"
              style={{ height: `${Math.max((day.count / max) * 84, 3)}px` }}
              title={`${day.label}: ${day.count} applications`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {days.map((day, i) => (
          <span key={i} className="flex-1 text-center text-[10px] font-medium text-slate-500">
            {day.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = getSupabase();
      const count = async (
        table: string,
        filter?: (q: any) => any,
      ): Promise<number> => {
        let query = supabase
          .from(table)
          .select("id", { count: "exact", head: true });
        if (filter) query = filter(query);
        const { count: n, error } = await query;
        if (error) throw new Error(error.message);
        return n ?? 0;
      };

      try {
        const [
          totalUsers,
          totalJobs,
          pendingJobs,
          liveJobs,
          totalApplications,
          totalCompanies,
          openReports,
        ] = await Promise.all([
          count("profiles"),
          count("jobs"),
          count("jobs", (q) => q.eq("status", "pending_review")),
          count("jobs", (q) => q.eq("status", "approved")),
          count("applications"),
          count("employers"),
          count("reports", (q) => q.eq("status", "open")),
        ]);
        if (!active) return;

        const { data: jobStatusRows, error: statusError } = await supabase
          .from("jobs")
          .select("status");
        if (statusError) throw new Error(statusError.message);
        const statusCounts = new Map<string, number>();
        for (const row of (jobStatusRows ?? []) as { status: string }[]) {
          statusCounts.set(row.status, (statusCounts.get(row.status) ?? 0) + 1);
        }
        const statusOrder = [
          "pending_review",
          "approved",
          "draft",
          "paused",
          "rejected",
          "closed",
          "expired",
        ];
        const jobsByStatus = statusOrder.map((status) => ({
          status,
          count: statusCounts.get(status) ?? 0,
        }));

        // Applications per day for the last 14 days (including today).
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - 13);
        const { data: appRows, error: appError } = await supabase
          .from("applications")
          .select("created_at")
          .gte("created_at", start.toISOString());
        if (appError) throw new Error(appError.message);
        const dayCounts = new Array(14).fill(0) as number[];
        for (const row of (appRows ?? []) as { created_at: string }[]) {
          const day = new Date(row.created_at);
          day.setHours(0, 0, 0, 0);
          const idx = Math.round((day.getTime() - start.getTime()) / 86_400_000);
          if (idx >= 0 && idx < 14) dayCounts[idx] += 1;
        }
        const appsByDay = dayCounts.map((n, i) => {
          const day = new Date(start);
          day.setDate(start.getDate() + i);
          return {
            label: day.toLocaleDateString("en-GB", { day: "numeric" }),
            count: n,
          };
        });

        const [{ data: pendingJobRows }, { data: companyRows }, { data: reportRows }] =
          await Promise.all([
            supabase
              .from("jobs")
              .select("id, title, created_at, employers(company_name)")
              .eq("status", "pending_review")
              .order("created_at", { ascending: true })
              .limit(5),
            supabase
              .from("employers")
              .select("id, company_name, city")
              .eq("is_verified", false)
              .order("created_at", { ascending: true })
              .limit(5),
            supabase
              .from("reports")
              .select("id, reason, created_at")
              .eq("status", "open")
              .order("created_at", { ascending: true })
              .limit(5),
          ]);
        if (!active) return;

        setData({
          totalUsers,
          totalJobs,
          pendingJobs,
          liveJobs,
          totalApplications,
          totalCompanies,
          openReports,
          jobsByStatus,
          appsByDay,
          attentionJobs: (
            (pendingJobRows ?? []) as unknown as {
              id: string;
              title: string;
              created_at: string;
              employers: { company_name: string } | null;
            }[]
          ).map((row) => ({
            id: row.id,
            title: row.title,
            company: row.employers?.company_name ?? "Unknown company",
            created_at: row.created_at,
          })),
          attentionCompanies: (companyRows ?? []) as DashboardData["attentionCompanies"],
          attentionReports: (reportRows ?? []) as DashboardData["attentionReports"],
        });
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Could not load the dashboard data.",
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminShell active="dashboard" title="Dashboard">
      {() => (
        <div className="space-y-4">
          {loadError ? (
            <div className="rounded-2xl bg-white p-6 shadow ring-1 ring-rose-200">
              <p className="font-semibold text-rose-700">
                The dashboard data could not be loaded: {loadError}
              </p>
            </div>
          ) : null}

          <section className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            <StatCard label="Total users" value={data?.totalUsers ?? 0} iconClasses="bg-violet-100 text-violet-700" icon={<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" /></>} />
            <StatCard label="Total jobs" value={data?.totalJobs ?? 0} iconClasses="bg-sky-100 text-sky-700" icon={<><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></>} />
            <StatCard label="Jobs pending review" value={data?.pendingJobs ?? 0} iconClasses="bg-amber-100 text-amber-700" icon={<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>} />
            <StatCard label="Live (approved) jobs" value={data?.liveJobs ?? 0} iconClasses="bg-emerald-100 text-emerald-700" icon={<><path d="m4 12.5 5 5L20 6.5" /></>} />
            <StatCard label="Total applications" value={data?.totalApplications ?? 0} iconClasses="bg-violet-100 text-violet-700" icon={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>} />
            <StatCard label="Companies" value={data?.totalCompanies ?? 0} iconClasses="bg-sky-100 text-sky-700" icon={<><path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /></>} />
            <StatCard label="Open reports" value={data?.openReports ?? 0} iconClasses="bg-rose-100 text-rose-700" icon={<><path d="M4 21V4" /><path d="M4 4h13l-2.5 4L17 12H4" /></>} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-2xl bg-white p-6 shadow ring-1 ring-violet-100">
              <h2 className="text-base font-bold text-navy-950">Jobs by status</h2>
              <div className="mt-4">
                <StatusDonut data={data?.jobsByStatus ?? []} total={data?.totalJobs ?? 0} />
              </div>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow ring-1 ring-violet-100">
              <h2 className="text-base font-bold text-navy-950">
                Applications — last 14 days
              </h2>
              <div className="mt-4">
                <ApplicationsBars days={data?.appsByDay ?? []} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-violet-100">
            <h2 className="text-base font-bold text-navy-950">Needs your attention</h2>
            {!data ? (
              <p className="mt-3 text-sm text-slate-500">Loading…</p>
            ) : data.pendingJobs + data.openReports === 0 &&
              data.attentionCompanies.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Nothing is waiting right now — no pending jobs, no
                unverified companies and no open reports.
              </p>
            ) : (
              <div className="mt-4 grid gap-6 lg:grid-cols-3">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                    Jobs awaiting review ({data.pendingJobs})
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {data.attentionJobs.map((job) => (
                      <li key={job.id}>
                        <Link
                          href="/admin/jobs"
                          className="block rounded-lg bg-violet-50 px-3 py-2 transition hover:bg-violet-100"
                        >
                          <span className="block truncate font-semibold text-navy-950">
                            {job.title}
                          </span>
                          <span className="block text-sm text-slate-500">
                            {job.company} • {formatAdminDate(job.created_at)}
                          </span>
                        </Link>
                      </li>
                    ))}
                    {data.attentionJobs.length === 0 ? (
                      <li className="text-sm text-slate-500">None pending.</li>
                    ) : null}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                    Companies awaiting verification
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {data.attentionCompanies.map((company) => (
                      <li key={company.id}>
                        <Link
                          href="/admin/companies"
                          className="block rounded-lg bg-violet-50 px-3 py-2 transition hover:bg-violet-100"
                        >
                          <span className="block truncate font-semibold text-navy-950">
                            {company.company_name}
                          </span>
                          <span className="block text-sm text-slate-500">
                            {company.city || "City not given"}
                          </span>
                        </Link>
                      </li>
                    ))}
                    {data.attentionCompanies.length === 0 ? (
                      <li className="text-sm text-slate-500">None waiting.</li>
                    ) : null}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                    Open reports ({data.openReports})
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {data.attentionReports.map((report) => (
                      <li key={report.id}>
                        <Link
                          href="/admin/reports"
                          className="block rounded-lg bg-violet-50 px-3 py-2 transition hover:bg-violet-100"
                        >
                          <span className="block truncate font-semibold text-navy-950">
                            {report.reason}
                          </span>
                          <span className="block text-sm text-slate-500">
                            {formatAdminDate(report.created_at)}
                          </span>
                        </Link>
                      </li>
                    ))}
                    {data.attentionReports.length === 0 ? (
                      <li className="text-sm text-slate-500">None open.</li>
                    ) : null}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
