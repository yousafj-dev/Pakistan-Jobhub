"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import EmployerGate from "@/components/employer/EmployerGate";
import type { EmployerRow } from "@/lib/employer";
import { formatPrice, isActiveJobStatus, planOf } from "@/lib/plans";

interface Stats {
  totalJobs: number;
  pendingReview: number;
  live: number;
  totalApplicants: number;
  activeJobs: number;
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow ring-1 ring-navy-200">
      <p className="text-3xl font-extrabold text-navy-950">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}

function CompanyCard({ employer }: { employer: EmployerRow | null }) {
  if (!employer) {
    return (
      <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
        <h2 className="text-lg font-bold text-navy-950">
          Start with your company profile
        </h2>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-slate-600">
          Jobs are posted under a company, so create your company profile
          first. An admin reviews every company before it appears in the
          public Companies directory.
        </p>
        <Link href="/employer/company" className="btn-accent mt-4">
          Create Company Profile
        </Link>
      </section>
    );
  }

  const initial = (employer.company_name.trim()[0] || "C").toUpperCase();

  return (
    <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
      <div className="flex flex-wrap items-start gap-4">
        <span
          aria-hidden
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy-700 text-2xl font-bold text-white"
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 text-xl font-extrabold text-navy-950">
            {employer.company_name}
            {employer.is_verified ? (
              <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                Verified
              </span>
            ) : null}
          </h2>
          <p className="mt-1 text-slate-600">
            {[employer.industry, employer.city, employer.province]
              .filter(Boolean)
              .join(" • ") || "Company details not completed yet"}
          </p>
          {employer.is_verified ? (
            <p className="mt-2 text-sm text-emerald-700">
              Your company is verified and appears in the public Companies
              directory.
            </p>
          ) : (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
              Verification pending — the admin reviews every company
              before it appears in the public Companies directory. You
              can post jobs in the meantime; they go through the same
              review before going live.
            </p>
          )}
        </div>
        <Link
          href="/employer/company"
          className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
        >
          Edit company profile
        </Link>
      </div>
    </section>
  );
}

function PlanCard({ employer, activeJobs }: { employer: EmployerRow; activeJobs: number }) {
  const plan = planOf(employer);
  const atLimit = activeJobs >= plan.jobLimit;
  const expiry = employer.plan_expires_at
    ? new Date(employer.plan_expires_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-navy-950">
            Plan: {plan.name}
            {plan.price > 0 ? (
              <span className="text-slate-500">
                {" "}
                — {formatPrice(plan.price)} / {plan.days} days
              </span>
            ) : null}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
            <strong className="text-navy-900">
              {activeJobs} of {plan.jobLimit}
            </strong>{" "}
            active jobs used
            {plan.featured
              ? " • your live jobs are shown as Featured"
              : ""}
            {expiry
              ? plan.key === employer.plan
                ? ` • plan active until ${expiry}`
                : ` • paid plan ended ${expiry}`
              : ""}
          </p>
          {atLimit ? (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
              You have reached your plan's active-job limit. Close a job
              or upgrade your plan to post another one.
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/pricing"
            className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
          >
            Compare plans
          </Link>
          <Link href="/employer/upgrade" className="btn-accent">
            Upgrade plan
          </Link>
        </div>
      </div>
    </section>
  );
}

function DashboardInner({ employer }: { employer: EmployerRow | null }) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let active = true;
    if (!employer) {
      setStats({
        totalJobs: 0,
        pendingReview: 0,
        live: 0,
        totalApplicants: 0,
        activeJobs: 0,
      });
      return;
    }
    (async () => {
      const supabase = getSupabase();
      const { data: jobRows } = await supabase
        .from("jobs")
        .select("id, status")
        .eq("employer_id", employer.id);
      if (!active) return;
      const jobs = (jobRows ?? []) as { id: string; status: string }[];

      let totalApplicants = 0;
      if (jobs.length) {
        const { count } = await supabase
          .from("applications")
          .select("id", { count: "exact", head: true })
          .in(
            "job_id",
            jobs.map((j) => j.id),
          );
        if (!active) return;
        totalApplicants = count ?? 0;
      }

      setStats({
        totalJobs: jobs.length,
        pendingReview: jobs.filter((j) => j.status === "pending_review").length,
        live: jobs.filter((j) => j.status === "approved").length,
        totalApplicants,
        activeJobs: jobs.filter((j) => isActiveJobStatus(j.status)).length,
      });
    })();
    return () => {
      active = false;
    };
  }, [employer]);

  return (
    <div className="mt-8 space-y-6">
      <CompanyCard employer={employer} />

      {employer ? (
        <>
          <PlanCard employer={employer} activeJobs={stats?.activeJobs ?? 0} />

          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total jobs posted" value={stats?.totalJobs ?? 0} />
            <StatCard
              label="Pending review"
              value={stats?.pendingReview ?? 0}
            />
            <StatCard label="Live (approved) jobs" value={stats?.live ?? 0} />
            <StatCard
              label="Total applicants"
              value={stats?.totalApplicants ?? 0}
            />
          </section>

          <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
            <h2 className="text-lg font-bold text-navy-950">Quick links</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/employer/jobs/new" className="btn-accent">
                Post a Job
              </Link>
              <Link
                href="/employer/jobs"
                className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
              >
                My Jobs
              </Link>
              <Link
                href="/employer/company"
                className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
              >
                Company Profile
              </Link>
              <Link
                href="/jobs"
                className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
              >
                View public jobs
              </Link>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

/** Employer dashboard — Phase 5. Company card + real counts from the DB. */
export default function EmployerDashboard() {
  return (
    <EmployerGate>
      {({ employer }) => <DashboardInner employer={employer} />}
    </EmployerGate>
  );
}
