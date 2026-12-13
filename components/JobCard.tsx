import Link from "next/link";
import SaveJobButton from "@/components/SaveJobButton";

/**
 * Job card — design LOCKED by the user 2 Dec 2026 from the B2 mockup:
 * circular company-initial badge, bold title, "Company • City, Pakistan •
 * Type" line, "Posted X ago" on the right, a green arrangement badge
 * (Remote/Hybrid), a grey PKR salary chip, and an outlined
 * "View Details" button. Renders REAL jobs only — fed from the database
 * in Phase 2/4; never sample data.
 */
export type JobCardData = {
  id: string;
  title: string;
  company: string;
  city: string;
  type: string; // e.g. "Full-time"
  arrangement?: string; // e.g. "Remote" | "Hybrid" | "On-site"
  salaryMin?: number; // PKR per month
  salaryMax?: number; // PKR per month
  postedLabel: string; // e.g. "2 days ago"
  /** Employer's plan gives Featured placement — small badge only;
   *  the rest of the locked card design is unchanged. */
  featured?: boolean;
  /** Category slug — not rendered on the card; used by the homepage
   *  category filter to show only jobs in the chosen category. */
  categorySlug?: string;
};

const badgeColors = [
  "bg-navy-700",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-indigo-600",
  "bg-teal-600",
];

function badgeColor(company: string) {
  let sum = 0;
  for (let i = 0; i < company.length; i++) sum += company.charCodeAt(i);
  return badgeColors[sum % badgeColors.length];
}

function formatSalary(min?: number, max?: number) {
  if (!min && !max) return null;
  const k = (v: number) =>
    v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`;
  if (min && max) return `PKR ${k(min)}–${k(max)} / month`;
  if (min) return `PKR ${k(min)}+ / month`;
  return `Up to PKR ${k(max!)} / month`;
}

export default function JobCard({ job }: { job: JobCardData }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  const initial = (job.company.trim()[0] || "J").toUpperCase();

  return (
    <article className="rounded-2xl bg-white p-5 shadow ring-1 ring-navy-200 transition hover:shadow-md">
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ${badgeColor(job.company)}`}
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-navy-950">
            <Link href={`/jobs/${job.id}`} className="hover:underline">
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-[15px] font-medium text-navy-700">
            {job.company} • {job.city}, Pakistan • {job.type}
          </p>
        </div>
        <span className="shrink-0 text-sm font-medium text-navy-500">
          Posted {job.postedLabel}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {job.featured ? (
          <span className="rounded-md bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        ) : null}
        {job.arrangement ? (
          <span className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
            {job.arrangement}
          </span>
        ) : null}
        {salary ? (
          <span className="rounded-md bg-navy-50 px-2.5 py-1 text-sm font-semibold text-navy-700 ring-1 ring-navy-100">
            {salary}
          </span>
        ) : null}
        <div className="ml-auto flex items-center gap-2">
          <SaveJobButton jobId={job.id} variant="card" />
          <Link
            href={`/jobs/${job.id}`}
            className="rounded-lg border border-navy-300 px-4 py-1.5 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
