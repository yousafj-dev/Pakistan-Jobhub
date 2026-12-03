import type { Metadata } from "next";
import Link from "next/link";
import { filterCompanies, getCompanies } from "@/lib/companies";
import CompanyCard from "@/components/CompanyCard";

export const metadata: Metadata = { title: "Companies" };

type SearchParams = { [key: string]: string | string[] | undefined };

/**
 * Companies directory — Phase 2 complete.
 * Search is a GET form whose query lives in the URL. The directory is
 * fed by getCompanies() (lib/companies.ts), which connects to the
 * database in Phase 3 — only companies that register AND pass admin
 * verification will ever appear here, so until then the page shows
 * its honest empty state.
 */
export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const raw = params.q;
  const q = (Array.isArray(raw) ? (raw[0] ?? "") : (raw ?? "")).trim();

  const allCompanies = await getCompanies();
  const results = filterCompanies(allCompanies, q);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Companies</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Browse employers hiring in Pakistan. A company appears here only
        after it registers and passes admin verification.
      </p>

      <form
        action="/companies"
        method="get"
        className="mt-6 flex max-w-xl gap-2"
        role="search"
      >
        <input
          type="text"
          name="q"
          placeholder="Search by company name, industry or city"
          className="input-field flex-1"
          defaultValue={q}
          aria-label="Search companies"
        />
        <button type="submit" className="btn-primary">
          Search
        </button>
      </form>

      <section className="mt-8">
        {allCompanies.length === 0 ? (
          <div className="empty-state">
            <p className="font-medium text-slate-600">
              No companies listed yet.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm">
              Verified company profiles will appear here once employers
              register and their companies pass admin verification.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <p className="font-medium text-slate-600">
              No companies match “{q}”.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm">
              Try a different name, industry or city.
            </p>
            <Link
              href="/companies"
              className="mt-4 inline-block font-medium text-navy-700 hover:underline"
            >
              View all companies
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-500">
              {results.length}{" "}
              {results.length === 1 ? "company" : "companies"} found
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((company) => (
                <CompanyCard key={company.slug} company={company} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
