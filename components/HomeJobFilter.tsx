"use client";

import { useState } from "react";
import Link from "next/link";
import JobCard, { type JobCardData } from "@/components/JobCard";

export type FilterCategory = { slug: string; name: string };

/**
 * Latest Jobs with a category filter — jobs sit directly under the
 * hero, and the categories live here as filter chips instead of a
 * separate cards section. "All" shows every approved job; picking a
 * category shows up to 6 jobs in that category, newest first.
 */
export default function HomeJobFilter({
  jobs,
  categories,
}: {
  jobs: JobCardData[];
  categories: FilterCategory[];
}) {
  const [active, setActive] = useState("all");
  const shown =
    active === "all"
      ? jobs
      : jobs.filter((job) => job.categorySlug === active);
  const visible = shown.slice(0, 6);

  if (jobs.length === 0) {
    return (
      <>
        <h2 className="section-title">Latest Jobs</h2>
        <div className="empty-state mt-6">
          <p className="font-medium text-slate-600">No jobs listed yet.</p>
          <p className="mt-2 text-sm">
            Jobs will appear here once verified employers start posting —
            launch coming soon.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className="section-title">Latest Jobs</h2>
      <p className="mt-1 text-sm font-medium text-slate-600">
        {shown.length === 1 ? "1 job found" : `${shown.length} jobs found`}
      </p>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActive("all")}
          className={chipClass(active === "all")}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            onClick={() => setActive(category.slug)}
            className={chipClass(active === category.slug)}
          >
            {category.name}
          </button>
        ))}
      </div>
      <Link
        href="/categories"
        className="mt-2 inline-block text-sm font-semibold text-navy-700 hover:underline"
      >
        View all categories
      </Link>
      {visible.length === 0 ? (
        <div className="empty-state mt-6">
          <p className="text-sm">
            No jobs in this category yet.{" "}
            <Link
              href="/jobs"
              className="font-semibold text-navy-700 hover:underline"
            >
              View all jobs
            </Link>
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {visible.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </>
  );
}

function chipClass(selected: boolean) {
  return selected
    ? "shrink-0 rounded-full bg-navy-900 px-4 py-2 text-sm font-semibold text-white"
    : "shrink-0 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-navy-700";
}
