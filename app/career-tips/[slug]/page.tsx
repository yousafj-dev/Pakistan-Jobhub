import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/lib/articles";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  return {
    title: article ? article.title : "Career Tips",
    description: article?.excerpt,
  };
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const others = articles.filter((a) => a.slug !== article.slug);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <Link
        href="/career-tips"
        className="text-sm font-medium text-navy-700 hover:underline"
      >
        ← All career tips
      </Link>

      <header className="mt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
          {article.readingTime}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight text-navy-950">
          {article.title}
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">
          {article.excerpt}
        </p>
      </header>

      <div className="mt-8 grid gap-8">
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-bold text-navy-950">{section.heading}</h2>
            {section.paragraphs.map((para, i) => (
              <p key={i} className="mt-3 leading-relaxed text-slate-700">
                {para}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
                {section.bullets.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      {others.length ? (
        <aside className="mt-12 rounded-2xl bg-navy-50 p-6 ring-1 ring-navy-100">
          <h2 className="font-bold text-navy-950">Read next</h2>
          <ul className="mt-3 space-y-2">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={`/career-tips/${other.slug}`}
                  className="font-medium text-navy-700 hover:underline"
                >
                  {other.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </main>
  );
}
