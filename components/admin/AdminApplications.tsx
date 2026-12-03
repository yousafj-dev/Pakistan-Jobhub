"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import ApplicationStatusPill from "@/components/ApplicationStatusPill";
import { formatAdminDate } from "@/lib/admin";

/**
 * Applications overview — Phase 6 (read-only).
 *
 * The most recent applications across all jobs, so the admin can see
 * platform activity at a glance. Candidate names are resolved from
 * public.profiles; job and company come from the joined rows.
 * Changing an application's status stays with the employer (their
 * applicants screen) — this list deliberately changes nothing.
 */

interface AdminApplicationRow {
  id: string;
  candidate_id: string;
  status: string;
  created_at: string;
  jobs: {
    title: string;
    employers: { company_name: string } | null;
  } | null;
}

export default function AdminApplications() {
  return (
    <AdminShell active="applications" title="Applications">
      {() => <ApplicationsInner />}
    </AdminShell>
  );
}

function ApplicationsInner() {
  const [rows, setRows] = useState<AdminApplicationRow[] | null>(null);
  const [names, setNames] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = getSupabase();
      const { data, error: queryError } = await supabase
        .from("applications")
        .select("id, candidate_id, status, created_at, jobs(title, employers(company_name))")
        .order("created_at", { ascending: false })
        .limit(100);
      if (!active) return;
      if (queryError) {
        setError(queryError.message);
        setRows([]);
        return;
      }
      const applications = (data ?? []) as unknown as AdminApplicationRow[];
      setRows(applications);

      const candidateIds = [...new Set(applications.map((a) => a.candidate_id))];
      if (candidateIds.length) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", candidateIds);
        if (!active) return;
        const map = new Map<string, string>();
        for (const p of (profiles ?? []) as { id: string; full_name: string | null }[]) {
          if (p.full_name) map.set(p.id, p.full_name);
        }
        setNames(map);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}
      <section className="overflow-hidden rounded-2xl bg-white shadow ring-1 ring-violet-100">
        {rows == null ? (
          <p className="p-6 text-slate-500">Loading applications…</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-slate-500">
            No applications have been submitted yet. When a job seeker
            applies to a live job, it will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((application) => (
              <li
                key={application.id}
                className="flex flex-wrap items-center gap-3 p-5"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-navy-950">
                    {names.get(application.candidate_id) ?? "Unknown candidate"}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Applied for{" "}
                    <span className="font-semibold text-slate-700">
                      {application.jobs?.title ?? "a removed job"}
                    </span>{" "}
                    at{" "}
                    {application.jobs?.employers?.company_name ??
                      "an unknown company"}{" "}
                    • {formatAdminDate(application.created_at)}
                  </p>
                </div>
                <ApplicationStatusPill status={application.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
