import type { Metadata } from "next";
import { categories } from "@/lib/categories";
import { cities } from "@/lib/locations";

export const metadata: Metadata = { title: "Find Jobs" };

const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const arrangements = ["On-site", "Remote", "Hybrid"];
const experienceLevels = ["Fresh / Entry-level", "1–2 years", "3–5 years", "5+ years"];

/**
 * Phase 1 skeleton: the filter UI is present but not wired to data yet.
 * Real search and listings arrive in Phase 2/4 — until then the results
 * area shows an honest empty state (no fake jobs, ever).
 */
export default function JobsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Find Jobs</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Filter sidebar (non-functional skeleton) */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5">
          <form action="/jobs" method="get" className="space-y-6">
            <div>
              <label htmlFor="q" className="text-sm font-semibold text-navy-900">
                Keyword
              </label>
              <input id="q" name="q" type="text" placeholder="Job title or keyword" className="input-field mt-2" />
            </div>

            <div>
              <label htmlFor="category" className="text-sm font-semibold text-navy-900">
                Category
              </label>
              <select id="category" name="category" className="input-field mt-2" defaultValue="">
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="city" className="text-sm font-semibold text-navy-900">
                City
              </label>
              <select id="city" name="city" className="input-field mt-2" defaultValue="">
                <option value="">All cities</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-navy-900">Job type</legend>
              <div className="mt-2 space-y-1.5 text-sm text-slate-600">
                {jobTypes.map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input type="checkbox" name="type" value={type} className="rounded" />
                    {type}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-navy-900">Work arrangement</legend>
              <div className="mt-2 space-y-1.5 text-sm text-slate-600">
                {arrangements.map((arrangement) => (
                  <label key={arrangement} className="flex items-center gap-2">
                    <input type="checkbox" name="arrangement" value={arrangement} className="rounded" />
                    {arrangement}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="experience" className="text-sm font-semibold text-navy-900">
                Experience
              </label>
              <select id="experience" name="experience" className="input-field mt-2" defaultValue="">
                <option value="">Any experience</option>
                {experienceLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-primary w-full">
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Results — honest empty state */}
        <section>
          <div className="empty-state">
            <p className="font-medium text-slate-600">No jobs to show yet.</p>
            <p className="mt-2 text-sm">
              Verified employers have not posted any vacancies yet. Jobs will
              appear here as soon as the first approved listings are published —
              launch coming soon.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
