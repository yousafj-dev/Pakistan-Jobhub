import type { Metadata } from "next";
import Link from "next/link";
import { categories } from "@/lib/categories";
import { cities } from "@/lib/locations";
import {
  educationLevels,
  filterJobs,
  getJobs,
  toJobCardData,
  type JobFilters,
} from "@/lib/jobs";
import JobCard from "@/components/JobCard";

export const metadata: Metadata = { title: "Find Jobs" };

const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const arrangements = ["On-site", "Remote", "Hybrid"];
const experienceLevels = ["Fresh / Entry-level", "1–2 years", "3–5 years", "5+ years"];

type SearchParams = { [key: string]: string | string[] | undefined };

function first(params: SearchParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function all(params: SearchParams, key: string): string[] {
  const value = params[key];
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

function toNumber(value: string): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

/**
 * Find Jobs — Phase 2 complete.
 * The filter form is a plain GET form: submitting rewrites the URL
 * search params, and this server component re-renders with real
 * filtering applied (lib/jobs.ts). Listings themselves come from
 * getJobs(), which connects to the database in Phase 3 — until then
 * the page shows its honest empty state.
 */
export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const q = first(params, "q");
  const category = first(params, "category");
  // The homepage hero sends a single "location" (city or province);
  // this page's own form sends "city". Support both.
  const location = first(params, "city") || first(params, "location");
  const selectedCity = cities.includes(location) ? location : "";
  const types = all(params, "type");
  const selectedArrangements = all(params, "arrangement");
  const experience = first(params, "experience");
  const education = first(params, "education");
  const salaryMinRaw = first(params, "salaryMin");
  const salaryMaxRaw = first(params, "salaryMax");

  const filters: JobFilters = {
    q: q || undefined,
    category: category || undefined,
    location: location || undefined,
    types,
    arrangements: selectedArrangements,
    experience: experience || undefined,
    education: education || undefined,
    salaryMin: toNumber(salaryMinRaw),
    salaryMax: toNumber(salaryMaxRaw),
  };

  const allJobs = await getJobs();
  // Featured-plan employers' jobs sort first (Phase 7); the rest
  // keep getJobs' newest-first order.
  const results = filterJobs(allJobs, filters).sort(
    (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false),
  );
  const hasActiveFilters = Boolean(
    q ||
      category ||
      location ||
      types.length ||
      selectedArrangements.length ||
      experience ||
      education ||
      salaryMinRaw ||
      salaryMaxRaw,
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Find Jobs</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Search verified vacancies across Pakistan. Every listing is reviewed
        and approved before it appears here, and applying is always free.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Filter sidebar — GET form, state lives in the URL. The
            tinted "Filters" header band marks this as the page's
            active control panel, standing out from the page tint. */}
        <aside className="h-fit overflow-hidden rounded-xl border border-slate-300 bg-white shadow">
          <div className="flex items-center gap-2 border-b border-navy-100 bg-navy-50 px-5 py-3.5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5 text-navy-700"
              aria-hidden
            >
              <path d="M4 7h16" />
              <path d="M7 12h10" />
              <path d="M10 17h4" />
            </svg>
            <h2 className="text-base font-bold text-navy-900">Filters</h2>
          </div>
          <form action="/jobs" method="get" className="space-y-6 p-5">
            <div>
              <label htmlFor="q" className="text-sm font-semibold text-navy-900">
                Keyword
              </label>
              <input
                id="q"
                name="q"
                type="text"
                placeholder="Job title, company or keyword"
                className="input-field mt-2"
                defaultValue={q}
              />
            </div>

            <div>
              <label htmlFor="category" className="text-sm font-semibold text-navy-900">
                Category
              </label>
              <select
                id="category"
                name="category"
                className="input-field mt-2"
                defaultValue={category}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="city" className="text-sm font-semibold text-navy-900">
                City
              </label>
              <select
                id="city"
                name="city"
                className="input-field mt-2"
                defaultValue={selectedCity}
              >
                <option value="">All cities</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              {location && !selectedCity ? (
                <p className="mt-1.5 text-sm font-medium text-slate-600">
                  Showing results for: {location}
                </p>
              ) : null}
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-navy-900">Job type</legend>
              <div className="mt-2 space-y-2 text-base font-medium text-slate-700">
                {jobTypes.map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="type"
                      value={type}
                      className="rounded"
                      defaultChecked={types.includes(type)}
                    />
                    {type}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-navy-900">
                Work arrangement
              </legend>
              <div className="mt-2 space-y-2 text-base font-medium text-slate-700">
                {arrangements.map((arrangement) => (
                  <label key={arrangement} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="arrangement"
                      value={arrangement}
                      className="rounded"
                      defaultChecked={selectedArrangements.includes(arrangement)}
                    />
                    {arrangement}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="experience" className="text-sm font-semibold text-navy-900">
                Experience
              </label>
              <select
                id="experience"
                name="experience"
                className="input-field mt-2"
                defaultValue={experience}
              >
                <option value="">Any experience</option>
                {experienceLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="education" className="text-sm font-semibold text-navy-900">
                Education
              </label>
              <select
                id="education"
                name="education"
                className="input-field mt-2"
                defaultValue={education}
              >
                <option value="">Any education</option>
                {educationLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-sm font-medium text-slate-600">
                Shows jobs you qualify for with this education.
              </p>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-navy-900">
                Salary range (PKR / month)
              </legend>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  name="salaryMin"
                  min={0}
                  step={1000}
                  placeholder="Min"
                  className="input-field"
                  defaultValue={salaryMinRaw}
                  aria-label="Minimum salary"
                />
                <span className="text-slate-400">–</span>
                <input
                  type="number"
                  name="salaryMax"
                  min={0}
                  step={1000}
                  placeholder="Max"
                  className="input-field"
                  defaultValue={salaryMaxRaw}
                  aria-label="Maximum salary"
                />
              </div>
            </fieldset>

            <button type="submit" className="btn-primary w-full">
              Apply Filters
            </button>
            {hasActiveFilters ? (
              <Link
                href="/jobs"
                className="block text-center text-sm font-semibold text-navy-700 hover:underline"
              >
                Clear all filters
              </Link>
            ) : null}
          </form>
        </aside>

        {/* Results */}
        <section>
          {allJobs.length === 0 ? (
            <div className="empty-state">
              <p className="font-medium text-slate-600">No jobs to show yet.</p>
              <p className="mx-auto mt-2 max-w-md text-sm">
                Verified employers have not posted any vacancies yet. Jobs
                will appear here as soon as the first approved listings are
                published — launch coming soon.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="empty-state">
              <p className="font-medium text-slate-600">
                No jobs match your filters.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm">
                Try removing some filters, or check back soon — new approved
                listings are added as employers post them.
              </p>
              <Link
                href="/jobs"
                className="mt-4 inline-block font-semibold text-navy-700 hover:underline"
              >
                Clear all filters
              </Link>
            </div>
          ) : (
            <>
              <p className="text-[15px] font-semibold text-slate-600">
                {results.length} {results.length === 1 ? "job" : "jobs"} found
              </p>
              <div className="mt-4 grid gap-4">
                {results.map((job) => (
                  <JobCard key={job.id} job={toJobCardData(job)} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
