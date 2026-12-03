import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/lib/articles";

export const metadata: Metadata = { title: "Career Tips" };

export default function CareerTipsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Career Tips</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Practical guides for job seekers in Pakistan — written by our team,
        free to read, no sign-up needed.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {articles.map((article) => (
          <article
            key={article.slug}
            className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy-100 transition hover:shadow-md"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
              {article.readingTime}
            </p>
            <h2 className="mt-2 text-lg font-bold leading-snug text-navy-950">
              <Link
                href={`/career-tips/${article.slug}`}
                className="hover:underline"
              >
                {article.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
              {article.excerpt}
            </p>
            <Link
              href={`/career-tips/${article.slug}`}
              className="mt-4 text-sm font-semibold text-navy-700 hover:underline"
            >
              Read article →
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
