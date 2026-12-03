import Link from "next/link";
import type { Company } from "@/lib/companies";

/**
 * Company card for the Companies directory. Only real companies that
 * registered and passed admin verification are ever rendered with it;
 * the "Verified" mark shows only when the record actually carries it.
 */
export default function CompanyCard({ company }: { company: Company }) {
  const initial = (company.name.trim()[0] || "C").toUpperCase();

  return (
    <article className="rounded-2xl bg-white p-5 shadow ring-1 ring-navy-200 transition hover:shadow-md">
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-700 text-lg font-bold text-white"
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-navy-950">
            {company.name}
            {company.verified ? (
              <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                Verified
              </span>
            ) : null}
          </h3>
          <p className="mt-0.5 text-[15px] font-medium text-navy-700">
            {company.industry} • {company.city}, {company.province}
          </p>
        </div>
      </div>
      {company.about ? (
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-slate-700">
          {company.about}
        </p>
      ) : null}
      <div className="mt-4">
        <Link
          href={`/jobs?q=${encodeURIComponent(company.name)}`}
          className="rounded-lg border border-navy-300 px-4 py-1.5 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
        >
          View jobs
        </Link>
      </div>
    </article>
  );
}
