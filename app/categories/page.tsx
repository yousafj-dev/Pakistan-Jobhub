import type { Metadata } from "next";
import { categories } from "@/lib/categories";
import CategoryCard from "@/components/CategoryCard";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Job Categories</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Browse jobs by category. Listings appear once verified employers start
        posting — categories are shown without counts until there is real data.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard key={category.slug} category={category} />
        ))}
      </div>
    </main>
  );
}
