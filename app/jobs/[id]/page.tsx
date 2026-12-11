import type { Metadata } from "next";
import Link from "next/link";
import { categories } from "@/lib/categories";
import { getJob, postedLabelFor, type Job } from "@/lib/jobs";
import { site } from "@/lib/site";
import ApplyPanel from "@/components/ApplyPanel";
import SaveJobButton from "@/components/SaveJobButton";
import JobViewCounter from "@/components/employer/JobViewCounter";

type Params = Promise<{ id: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const job = await getJob(id);
  return {
    title: job ? `${job.title} — ${job.company}` : "Job Details",
  };
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatSalary(job: Job): string | null {
  if (!job.salaryMin && !job.salaryMax) return null;
  const fmt = (v: number) => `Rs ${v.toLocaleString("en-PK")}`;
  if (job.salaryMin && job.salaryMax) {
    return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)} per month`;
  }
  if (job.salaryMin) return `${fmt(job.salaryMin)}+ per month`;
  return `Up to ${fmt(job.salaryMax!)} per month`;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
      <h2 className="text-lg font-bold text-navy-950">{title}</h2>
      <div className="mt-3 text-[15px] leading-relaxed text-slate-700">
        {children}
      </div>
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

/**
 * Job Details.
 * Data comes from getJob() (lib/jobs.ts, live Supabase since Phase 3);
 * an id that is not an approved, published listing honestly renders
 * the "not available" state below. The How to Apply section is the
 * Phase 4 ApplyPanel (real applications), and candidates also get a
 * SaveJobButton bookmark toggle in the header.
 */
export default async function JobDetailsPage({ params }: { params: Params }) {
  const { id } = await params;
  const job = await getJob(id);

  if (!job) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <Link
          href="/jobs"
          className="text-sm font-medium text-navy-700 hover:underline"
        >
          ← Back to jobs
        </Link>
        <div className="empty-state mt-6">
          <p className="font-medium text-slate-600">
            This listing is not available.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm">
            It may have expired, been removed by the employer or an admin, or
            not been published yet. Listings only appear on {site.name} after
            admin approval, and expired jobs are closed automatically.
          </p>
          <Link href="/jobs" className="btn-primary mt-5">
            Browse all jobs
          </Link>
        </div>
      </main>
    );
  }

  const category = categories.find((c) => c.slug === job.categorySlug);
  const salary = formatSalary(job);
  const initial = (job.company.trim()[0] || "J").toUpperCase();

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12">
      {/* getJob only returns approved jobs, so this counts views of
          live listings only (Phase 5). */}
      <JobViewCounter jobId={job.id} />
      <Link
        href="/jobs"
        className="text-sm font-medium text-navy-700 hover:underline"
      >
        ← Back to jobs
      </Link>

      {/* Header — JobCard-style summary */}
      <header className="mt-4 rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
        {job.posterUrl ? (
          <img
            src={job.posterUrl}
            alt={`${job.title} poster`}
            className="mb-5 w-full rounded-xl object-cover"
          />
        ) : null}
        <div className="flex flex-wrap items-start gap-4">
          {job.logoUrl ? (
            <img
              src={job.logoUrl}
              alt={`${job.company} logo`}
              className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-navy-200"
            />
          ) : (
            <span
              aria-hidden
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy-700 text-2xl font-bold text-white"
            >
              {initial}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold text-navy-950">{job.title}</h1>
            <p className="mt-1 text-slate-600">
              {job.company} • {job.city}, {job.province} • {job.type}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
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
              {category ? (
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-700">
                  {category.name}
                </span>
              ) : null}
              <span className="text-sm font-medium text-navy-500">
                Posted {postedLabelFor(job.postedAt)} • {formatDate(job.postedAt)}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm ring-1 ring-amber-200">
              <p className="font-semibold text-amber-900">Apply before</p>
              <p className="mt-0.5 text-amber-800">{formatDate(job.deadline)}</p>
            </div>
            <SaveJobButton jobId={job.id} variant="details" />
          </div>
        </div>

        {/* The post itself — shown first, all details below. */}
        <div className="mt-5 border-t border-navy-100 pt-5 text-[15px] leading-relaxed text-slate-700">
          {job.description.split("\n").filter(Boolean).map((para, i) => (
            <p key={i} className={i > 0 ? "mt-3" : undefined}>
              {para}
            </p>
          ))}
        </div>
      </header>

      <div className="mt-6 grid gap-6">

        {job.responsibilities.length ? (
          <Section title="Responsibilities">
            <BulletList items={job.responsibilities} />
          </Section>
        ) : null}

        {job.requirements.length ? (
          <Section title="Requirements">
            <BulletList items={job.requirements} />
          </Section>
        ) : null}

        <Section title="Education & Experience">
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-semibold text-navy-900">Education</dt>
              <dd className="mt-0.5">{job.education}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-navy-900">Experience</dt>
              <dd className="mt-0.5">{job.experience}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-navy-900">Job type</dt>
              <dd className="mt-0.5">{job.type}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-navy-900">Location</dt>
              <dd className="mt-0.5">
                {job.city}, {job.province}
                {job.arrangement ? ` • ${job.arrangement}` : ""}
              </dd>
            </div>
          </dl>
        </Section>

        <Section title="Salary & Benefits">
          {salary ? (
            <p>
              <span className="font-semibold text-navy-900">Salary:</span>{" "}
              {salary}, as stated by the employer.
            </p>
          ) : (
            <p>The employer has not disclosed a salary range for this role.</p>
          )}
          {job.benefits ? <p className="mt-3">{job.benefits}</p> : null}
        </Section>

        <Section title="How to Apply">
          {job.contactInfo ? (
            <div className="mb-4">
              <p className="font-semibold text-navy-900">
                Contact the employer directly:
              </p>
              {job.contactInfo
                .split("\n")
                .filter(Boolean)
                .map((line, i) => (
                  <p key={i} className="mt-1">
                    {line}
                  </p>
                ))}
            </div>
          ) : null}
          <ApplyPanel jobId={job.id} />
        </Section>

        <p className="text-sm text-slate-500">
          Something wrong with this listing?{" "}
          <Link href="/contact?subject=report" className="font-medium text-navy-700 hover:underline">
            Report this job
          </Link>{" "}
          and an admin will review it.
        </p>
      </div>
    </main>
  );
}
