import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { categories } from "@/lib/categories";
import { categoryImages } from "@/lib/categoryImages";
import { heroImage } from "@/lib/hero";
import HeaderMenu from "@/components/HeaderMenu";
import BackButton from "@/components/BackButton";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

const mainNav = [
  { label: "Jobs", href: "/jobs" },
  { label: "Companies", href: "/companies" },
  { label: "Career Advice", href: "/career-tips" },
  { label: "Resources", href: "/help" },
  { label: "About", href: "/about" },
];

const footerNav = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Help", href: "/help" },
  { label: "FAQs", href: "/faqs" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

function LogoMark() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-600">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6 text-white"
        aria-hidden
      >
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <path d="M2 13h20" />
      </svg>
    </span>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
            <HeaderMenu />
            <Link href="/" className="flex items-center gap-2.5">
              <LogoMark />
              <span className="text-xl font-extrabold tracking-tight text-navy-900">
                {site.name}
              </span>
            </Link>
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-600">
              {mainNav.map((item) => (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className="transition hover:text-navy-800"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-4 text-sm font-semibold">
              <Link
                href="/login"
                className="text-slate-700 transition hover:text-navy-800"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-accent-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-accent-700"
              >
                Post a Job
              </Link>
            </div>
          </div>
        </header>

        <BackButton />

        <div className="flex-1">{children}</div>

        <footer className="bg-navy-950 text-navy-100">
          <div className="mx-auto w-full max-w-6xl px-4 py-10">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-lg font-bold text-white">{site.name}</p>
                <p className="mt-1 text-sm text-navy-200">{site.tagline}</p>
              </div>
              <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                {footerNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="transition hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="text-sm">
                <p className="font-bold text-white">Contact</p>
                <ul className="mt-2 space-y-1.5 font-medium text-navy-200">
                  <li>
                    Email:{" "}
                    <a
                      href="mailto:yousafjanii028@gmail.com"
                      className="underline transition hover:text-white"
                    >
                      yousafjanii028@gmail.com
                    </a>
                  </li>
                  <li>
                    <Link href="/contact" className="transition hover:text-white">
                      Contact page
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="transition hover:text-white">
                      Report a job or scam
                    </Link>
                  </li>
                  <li>
                    <Link href="/faqs" className="transition hover:text-white">
                      FAQs
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <p className="mt-8 border-t border-navy-800 pt-4 text-xs text-navy-300">
              © {new Date().getFullYear()} {site.name}. Every job listing is
              reviewed and approved before it is published. We never charge job
              seekers to apply, and we never guarantee employment.
            </p>
            <details className="mt-4 text-xs text-navy-300">
              <summary className="cursor-pointer font-medium text-navy-200 hover:text-white">
                Photo credits
              </summary>
              <ul className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
                <li>
                  Homepage photo:{" "}
                  <a
                    href={heroImage.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-white"
                  >
                    {heroImage.credit}
                  </a>
                </li>
                {categories.map((category) => {
                  const image = categoryImages[category.slug];
                  if (!image) return null;
                  return (
                    <li key={category.slug}>
                      {category.name}:{" "}
                      <a
                        href={image.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-white"
                      >
                        {image.credit}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3">
                All photos are Creative Commons or public-domain images
                sourced via Openverse (Flickr, Wikimedia Commons, Rawpixel,
                StockSnap).
              </p>
            </details>
          </div>
        </footer>
      </body>
    </html>
  );
}
