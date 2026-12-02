import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

const mainNav = [
  { label: "Find Jobs", href: "/jobs" },
  { label: "Companies", href: "/companies" },
  { label: "Categories", href: "/categories" },
  { label: "Career Tips", href: "/career-tips" },
];

const footerNav = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Help", href: "/help" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <header className="border-b border-slate-200 bg-navy-900 text-white">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
            <Link href="/" className="text-xl font-bold tracking-tight">
              {site.name}
            </Link>
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
              {mainNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-navy-100 transition hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-3 text-sm font-medium">
              <Link href="/login" className="text-navy-100 transition hover:text-white">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-accent-600 px-4 py-2 font-semibold text-white transition hover:bg-accent-700"
              >
                Register
              </Link>
            </div>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="border-t border-slate-200 bg-navy-950 text-navy-100">
          <div className="mx-auto w-full max-w-6xl px-4 py-10">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-lg font-bold text-white">{site.name}</p>
                <p className="mt-1 text-sm text-navy-200">{site.tagline}</p>
              </div>
              <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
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
            </div>
            <p className="mt-8 border-t border-navy-800 pt-4 text-xs text-navy-300">
              © {new Date().getFullYear()} {site.name}. Every job listing is
              reviewed and approved before it is published. We never charge job
              seekers to apply, and we never guarantee employment.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
