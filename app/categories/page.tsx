import type { Metadata } from "next";
import Link from "next/link";
import { categories } from "@/lib/categories";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Job Categories</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Browse jobs by category. Listings appear once verified employers start
        posting — categories are shown without counts until there is real data.
      </p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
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
    </main>
  );
}
