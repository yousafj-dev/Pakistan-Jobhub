import Link from "next/link";
import type { Category } from "@/lib/categories";
import { categoryImages } from "@/lib/categoryImages";

/**
 * Photo category card (Idea B2 design): a photo of a person doing the
 * job, with the category name in bold white text at the bottom over a
 * dark gradient. Falls back to a plain navy card if a category ever
 * has no mapped photo.
 */
export default function CategoryCard({ category }: { category: Category }) {
  const image = categoryImages[category.slug];

  if (!image) {
    return (
      <Link
        href={`/jobs?category=${category.slug}`}
        className="job-card text-center font-medium text-navy-800"
      >
        {category.name}
      </Link>
    );
  }

  return (
    <Link
      href={`/jobs?category=${category.slug}`}
      className="group relative block aspect-[16/10] overflow-hidden rounded-xl shadow-sm transition hover:shadow-lg"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={category.name}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/25 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
        <span className="text-base font-bold leading-snug text-white drop-shadow sm:text-lg">
          {category.name}
        </span>
        <span
          aria-hidden
          className="shrink-0 text-lg font-bold text-white/80 transition group-hover:translate-x-0.5 group-hover:text-white"
        >
          →
        </span>
      </span>
    </Link>
  );
}
