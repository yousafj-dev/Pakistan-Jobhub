import Link from "next/link";
import { site } from "@/lib/site";
import { categories } from "@/lib/categories";
import { cities, provinces } from "@/lib/locations";

const careerResources = [
  {
    title: "CV Writing",
    text: "How to write a clear, honest CV that employers in Pakistan actually read.",
  },
  {
    title: "Interview Preparation",
    text: "Common interview questions and how to prepare for them with confidence.",
  },
  {
    title: "Job-Search Guidance",
    text: "Practical steps for finding real vacancies — and spotting fake ones.",
  },
];

export default function HomePage() {
  return (
    <main>
      {/* Hero + search */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight">
            {site.tagline}
          </h1>
          <p className="mt-4 max-w-2xl text-navy-100">
            Search verified job vacancies across Pakistan. Every listing on{" "}
            {site.name} is reviewed and approved before it goes public, and
            applying is always free for job seekers.
          </p>
          {/* Skeleton search — wired to real data in Phase 2/4. */}
          <form
            action="/jobs"
            method="get"
            className="mt-8 flex flex-col gap-3 rounded-xl bg-white p-3 sm:flex-row"
          >
            <input
              type="text"
              name="q"
              placeholder="Job title or keyword"
              className="input-field flex-1"
            />
            <select name="location" className="input-field sm:w-56" defaultValue="">
              <option value="">All locations</option>
              <optgroup label="Cities">
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Provinces">
                {provinces.map((province) => (
                  <option key={province.code} value={province.name}>
                    {province.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <button type="submit" className="btn-accent">
              Search Jobs
            </button>
          </form>
        </div>
      </section>

      {/* Popular categories — no vacancy counts until real data exists */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="section-title">Popular Categories</h2>
          <Link href="/categories" className="text-sm font-semibold text-navy-700 hover:underline">
            View all categories
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/jobs?category=${category.slug}`}
              className="job-card text-center font-medium text-navy-800"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Latest jobs — honest empty state until verified employers post */}
      <section className="bg-slate-50">
        <div className="mx-auto w-full max-w-6xl px-4 py-14">
          <h2 className="section-title">Latest Jobs</h2>
          <div className="empty-state mt-6">
            <p className="font-medium text-slate-600">No jobs listed yet.</p>
            <p className="mt-2 text-sm">
              Jobs will appear here once verified employers start posting —
              launch coming soon.
            </p>
          </div>
        </div>
      </section>

      {/* Featured jobs — sponsored placements, always labelled */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14">
        <div className="flex items-center gap-3">
          <h2 className="section-title">Featured Jobs</h2>
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
            Sponsored
          </span>
        </div>
        <div className="empty-state mt-6">
          <p className="text-sm">
            This is a sponsored placement area. Featured jobs from employers
            will appear here in a later phase and will always be clearly
            labelled as sponsored.
          </p>
        </div>
      </section>

      {/* Top companies — empty state until employers are verified */}
      <section className="bg-slate-50">
        <div className="mx-auto w-full max-w-6xl px-4 py-14">
          <h2 className="section-title">Top Companies</h2>
          <div className="empty-state mt-6">
            <p className="text-sm">
              Company profiles will appear here once employers register and
              their companies are verified.
            </p>
          </div>
        </div>
      </section>

      {/* Career resources teaser */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="section-title">Career Resources</h2>
          <Link href="/career-tips" className="text-sm font-semibold text-navy-700 hover:underline">
            All career tips
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {careerResources.map((resource) => (
            <Link key={resource.title} href="/career-tips" className="job-card">
              <h3 className="font-semibold text-navy-900">{resource.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{resource.text}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Employer CTA */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Are you hiring?</h2>
            <p className="mt-2 max-w-xl text-navy-100">
              Register your company, post a vacancy, and review applicants in
              one place. Listings go live after a quick admin review, so job
              seekers can trust what they see.
            </p>
          </div>
          <Link href="/register" className="btn-accent shrink-0">
            Register as an Employer
          </Link>
        </div>
      </section>
    </main>
  );
}
