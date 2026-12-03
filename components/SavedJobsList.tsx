"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { getJobs, toJobCardData, type Job } from "@/lib/jobs";
import JobCard from "@/components/JobCard";

/**
 * Saved Jobs list — Phase 4. The candidate's saved job ids come from
 * `saved_jobs` (owner-only under Row Level Security); the job details
 * themselves come through the normal public jobs query, so a job that
 * has been closed or removed since it was saved simply no longer
 * appears. Signed-out visitors are redirected to /login.
 */
export default function SavedJobsList() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[] | null>(null);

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
      const { data } = await supabase
        .from("saved_jobs")
        .select("job_id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (!active) return;
      const ids = (data ?? []).map((row) => row.job_id as string);
      if (ids.length === 0) {
        setJobs([]);
        return;
      }
      const all = await getJobs();
      if (!active) return;
      const byId = new Map(all.map((job) => [job.id, job]));
      setJobs(
        ids
          .map((id) => byId.get(id))
          .filter((job): job is Job => Boolean(job)),
      );
    })();
    return () => {
      active = false;
    };
  }, [router]);

  if (jobs === null) {
    return (
      <div className="empty-state mt-8">
        <p>Loading your saved jobs…</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-slate-600">
          You have not saved any jobs yet.
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          Tap “Save job” on any listing and it will be kept here so you
          can come back to it later.
        </p>
        <Link href="/jobs" className="btn-primary mt-5">
          Browse jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-4">
      {jobs.map((job) => (
        <JobCard key={job.id} job={toJobCardData(job)} />
      ))}
    </div>
  );
}
