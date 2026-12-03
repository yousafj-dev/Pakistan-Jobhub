"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import ApplicationStatusPill from "@/components/ApplicationStatusPill";

interface ApplicationRow {
  id: string;
  status: string;
  created_at: string;
  job_id: string;
  jobs: {
    title: string;
    city: string;
    employers: { company_name: string } | null;
  } | null;
}

function formatAppliedDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * My Applications list — Phase 4. Reads the signed-in candidate's own
 * applications (Row Level Security only ever returns their rows),
 * joined with the job and company names. Signed-out visitors are
 * redirected to /login.
 */
export default function MyApplicationsList() {
  const router = useRouter();
  const [rows, setRows] = useState<ApplicationRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user ?? null;
      if (!user) {
        router.replace("/login");
        return;
      }
      const { data, error } = await supabase
        .from("applications")
        .select(
          "id, status, created_at, job_id, jobs(title, city, employers(company_name))",
        )
        .eq("candidate_id", user.id)
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) {
        setLoadError("Could not load your applications. Please try again.");
        setRows([]);
        return;
      }
      setRows((data ?? []) as unknown as ApplicationRow[]);
    })();
    return () => {
      active = false;
    };
  }, [router]);

  if (rows === null) {
    return (
      <div className="empty-state mt-8">
        <p>Loading your applications…</p>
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

  if (rows.length === 0) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-slate-600">
          You have not applied to any jobs yet.
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          When you apply, each application and its status — submitted,
          under review, shortlisted and more — will appear here.
        </p>
        <Link href="/jobs" className="btn-primary mt-5">
          Browse jobs
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-8 space-y-4">
      {rows.map((row) => (
        <li
          key={row.id}
          className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy-100"
        >
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-navy-950">
                <Link href={`/jobs/${row.job_id}`} className="hover:underline">
                  {row.jobs?.title ?? "Job listing"}
                </Link>
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {row.jobs?.employers?.company_name ?? "Company"}
                {row.jobs?.city ? ` • ${row.jobs.city}` : ""}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Applied on {formatAppliedDate(row.created_at)}
              </p>
            </div>
            <ApplicationStatusPill status={row.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}
