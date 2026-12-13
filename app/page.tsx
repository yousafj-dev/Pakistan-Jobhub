import Link from "next/link";
import { site } from "@/lib/site";
import { categories } from "@/lib/categories";
import { cities, provinces } from "@/lib/locations";
import { heroImage } from "@/lib/hero";
import { getJobs, toJobCardData } from "@/lib/jobs";
import { getCompanies } from "@/lib/companies";
import CompanyCard from "@/components/CompanyCard";
import HomeJobFilter from "@/components/HomeJobFilter";
import JobCard from "@/components/JobCard";

/**
 * The six homepage categories, in the approved mockup's order
 * (Idea B2: IT, Teaching, Banking, Medical, Engineering, Government).
 */
/* Rebuild this page at most once a minute, so newly approved jobs
   appear on the homepage without waiting for a redeploy. Without
   this, the homepage stayed frozen at "No jobs listed yet" even
   after jobs went live on /jobs. */
export const revalidate = 60;

const featuredSlugs = [
  "it-software",
  "teaching-education",
  "banking-finance",
  "medical-healthcare",
  "engineering",
  "government-public-sector",
];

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

export default async function HomePage() {
  const [allJobs, allCompanies] = await Promise.all([
    getJobs(),
    getCompanies(),
  ]);
  // Featured = approved jobs whose employer's effective plan is
  // Featured or Premium (Phase 7). Always labelled as sponsored.
  const featuredJobs = allJobs.filter((job) => job.featured).slice(0, 6);
  // Categories shown as filter chips above the jobs: the six homepage
  // categories, plus any category an approved job actually belongs to,
  // so a live job's own category is always filterable.
  const filterSlugs = [...featuredSlugs];
  for (const slug of [...new Set(allJobs.map((job) => job.categorySlug))]) {
    if (!filterSlugs.includes(slug)) filterSlugs.push(slug);
  }
  const filterCategories = filterSlugs
    .map((slug) => categories.find((category) => category.slug === slug))
    .filter((category) => category !== undefined);
  return (
    <main>
      {/* Hero + search — photo background with navy overlay (Idea B2) */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage.url}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-950/45 to-navy-950/70" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:py-20">
          <h1 className="mx-auto max-w-3xl text-center text-4xl font-extrabold leading-tight drop-shadow sm:text-5xl">
            {site.tagline}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-center text-navy-100">
            Discover opportunities from companies across Pakistan — every
            listing on {site.name} is reviewed before it goes public, and
            applying is always free.
          </p>
          {/* Skeleton search — wired to real data in Phase 2/4. */}
          <form
            action="/jobs"
            method="get"
            className="mx-auto mt-9 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2.5 shadow-2xl sm:flex-row"
          >
            <input
              type="text"
              name="q"
              placeholder="Job title, keyword, or company"
              className="input-field flex-1 border-0 focus:ring-0"
            />
            <select
              name="location"
              className="input-field border-0 focus:ring-0 sm:w-56"
              defaultValue=""
            >
              <option value="">City, province, or remote</option>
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
            <button type="submit" className="btn-accent px-8">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Latest jobs — approved jobs, newest first, with a category
          filter; jobs sit directly under the hero. Honest empty state
          until verified employers post. */}
      <section className="bg-white shadow-sm">
        <div className="mx-auto w-full max-w-6xl px-4 py-14">
          <HomeJobFilter
            jobs={allJobs.map((job) => toJobCardData(job))}
            categories={filterCategories}
          />
        </div>
      </section>

      {/* Featured jobs — sponsored placements, always labelled */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14">
        <div className="flex items-center gap-3">
          <h2 className="section-title">Featured Jobs</h2>
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-semibold uppercase tracking-wide text-amber-800">
            Sponsored
          </span>
        </div>
        {featuredJobs.length === 0 ? (
          <div className="empty-state mt-6">
            <p className="text-sm">
              No featured jobs right now. Employers on a Featured or
              Premium plan have their live jobs shown here — always
              clearly labelled as sponsored.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={toJobCardData(job)} />
            ))}
          </div>
        )}
      </section>

      {/* Top companies — verified employers only, same source as the
          Companies directory; honest empty state until one is verified */}
      <section className="bg-white shadow-sm">
        <div className="mx-auto w-full max-w-6xl px-4 py-14">
          <h2 className="section-title">Top Companies</h2>
          {allCompanies.length === 0 ? (
            <div className="empty-state mt-6">
              <p className="text-sm">
                Company profiles will appear here once employers register and
                their companies are verified.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allCompanies.slice(0, 6).map((company) => (
                <CompanyCard key={company.slug} company={company} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Career resources teaser */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="section-title">Career Resources</h2>
          <Link
            href="/career-tips"
            className="text-sm font-semibold text-navy-700 hover:underline"
          >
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

      {/* Employer CTA — green banner (Idea B2) */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-16">
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-gradient-to-r from-accent-700 to-accent-600 px-6 py-10 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <h2 className="text-2xl font-bold">
              Are you an employer? Post a job to reach qualified candidates
            </h2>
            <p className="mt-2 max-w-xl text-accent-50">
              Register your company, post a vacancy, and review applicants in
              one place. Listings go live after a quick admin review, so job
              seekers can trust what they see.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 rounded-lg bg-white px-6 py-3 font-semibold text-accent-700 shadow transition hover:bg-accent-50"
          >
            Register as an Employer
          </Link>
        </div>
      </section>
    </main>
  );
}
