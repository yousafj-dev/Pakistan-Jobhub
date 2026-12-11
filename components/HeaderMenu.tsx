"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { site } from "@/lib/site";
import { categories } from "@/lib/categories";
import { cities } from "@/lib/locations";
import { educationLevels } from "@/lib/jobs";
import { getSupabase } from "@/lib/supabase";

/**
 * Hamburger menu (top-left of the header, before the logo).
 *
 * The drawer is rendered through a React portal to <body>: the site
 * header is sticky and uses backdrop-blur, and a backdrop-filter
 * ancestor becomes the containing block for position:fixed
 * descendants — which trapped and squished the drawer inside the
 * header. Portalling to <body> means no ancestor can clip it.
 *
 * The drawer holds the full navigation AND the job filters (the user
 * asked for "sary filter yaha bhi add krdo"). The filter form is a
 * plain GET form to /jobs whose field names and values mirror the
 * Find Jobs page exactly (app/jobs/page.tsx), so submitting it lands
 * on /jobs with the same URL params the page's own sidebar produces.
 */
const menuLinks = [
  { label: "Home", href: "/" },
  { label: "Find Jobs", href: "/jobs" },
  { label: "Companies", href: "/companies" },
  { label: "Categories", href: "/categories" },
  { label: "Career Tips", href: "/career-tips" },
  { label: "FAQs", href: "/faqs" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

// Filter option lists — mirrored exactly from app/jobs/page.tsx so the
// values submitted from this menu are the ones filterJobs() matches on.
const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const arrangements = ["On-site", "Remote", "Hybrid"];
const experienceLevels = ["Fresh / Entry-level", "1–2 years", "3–5 years", "5+ years"];

function FilterSelect({
  id,
  name,
  label,
  allLabel,
  options,
}: {
  id: string;
  name: string;
  label: string;
  allLabel: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-navy-900">
        {label}
      </label>
      <select id={id} name={name} className="input-field mt-1.5" defaultValue="">
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * One drawer navigation row. The row for the page the user is
 * currently on gets a filled navy-tint background + bold text (the
 * same active-section marking as the desktop NavLinks), extended
 * slightly past the text via negative margins so the highlight reads
 * as a proper band.
 */
function DrawerLink({
  href,
  label,
  active,
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`-mx-3 flex items-center justify-between rounded-lg px-3 py-3 text-base transition ${
        active
          ? "bg-navy-100 font-bold text-navy-950"
          : "font-semibold text-navy-900 hover:text-navy-600"
      }`}
    >
      {label}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-4 w-4 ${active ? "text-navy-600" : "text-navy-300"}`}
        aria-hidden
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

export default function HeaderMenu() {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const linkActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState(false);

  // Portals need the DOM; only render the drawer after mount so SSR
  // and hydration stay clean.
  useEffect(() => {
    setMounted(true);
  }, []);

  // Session state for the drawer's My Account section (Phase 4) —
  // mirrors AuthNav: candidates get profile / applications / saved
  // jobs links, and the bottom Sign In becomes Log out.
  useEffect(() => {
    const supabase = getSupabase();
    let active = true;

    async function resolveUser(nextUser: User | null) {
      if (!active) return;
      setUser(nextUser);
      if (!nextUser) {
        setRole("");
        setIsAdmin(false);
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("role, is_admin")
        .eq("id", nextUser.id)
        .maybeSingle();
      if (!active) return;
      setRole(data?.role ?? "");
      setIsAdmin(data?.is_admin === true);
    }

    supabase.auth
      .getSession()
      .then(({ data }) => resolveUser(data.session?.user ?? null));
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => resolveUser(session?.user ?? null),
    );
    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await getSupabase().auth.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const accountLinks = user
    ? [
        { label: "My Profile", href: "/profile" },
        ...(role === "candidate"
          ? [
              { label: "My Applications", href: "/my/applications" },
              { label: "Saved Jobs", href: "/my/saved" },
            ]
          : []),
        ...(role === "employer"
          ? [{ label: "Employer Dashboard", href: "/employer" }]
          : []),
        ...(role === "admin" || isAdmin
          ? [{ label: "Admin Panel", href: "/admin" }]
          : []),
      ]
    : [];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open ]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="site-menu-drawer"
        className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-navy-900 transition hover:bg-slate-100"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="h-6 w-6"
          aria-hidden
        >
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
      </button>

      {mounted && open
        ? createPortal(
            <>
              {/* Backdrop */}
              <div
                onClick={close}
                aria-hidden
                className="animate-fade-in fixed inset-0 z-[60] bg-navy-950/50"
              />
              {/* Drawer panel */}
              <aside
                id="site-menu-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Site menu"
                className="animate-slide-in-left fixed left-0 top-0 z-[70] flex h-dvh w-80 max-w-[85vw] flex-col bg-white shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <span className="text-lg font-extrabold tracking-tight text-navy-900">
                    {site.name}
                  </span>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close menu"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="h-5 w-5"
                      aria-hidden
                    >
                      <path d="M6 6l12 12" />
                      <path d="M18 6L6 18" />
                    </svg>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                  <nav aria-label="Menu">
                    <ul className="divide-y divide-navy-100 px-5">
                      {menuLinks.map((item) => (
                        <li key={item.href}>
                          <DrawerLink
                            href={item.href}
                            label={item.label}
                            active={linkActive(item.href)}
                            onClick={close}
                          />
                        </li>
                      ))}
                    </ul>
                  </nav>

                  {accountLinks.length ? (
                    <div className="border-t border-slate-200 pb-4">
                      <h2 className="bg-navy-50 px-5 py-3 text-sm font-bold uppercase tracking-wide text-navy-900">
                        My Account
                      </h2>
                      <ul className="mt-1 divide-y divide-navy-100 px-5">
                        {accountLinks.map((item) => (
                          <li key={item.href}>
                            <DrawerLink
                              href={item.href}
                              label={item.label}
                              active={linkActive(item.href)}
                              onClick={close}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="border-t border-slate-200 pb-5">
                    <h2 className="bg-navy-50 px-5 py-3 text-sm font-bold uppercase tracking-wide text-navy-900">
                      Job Filters
                    </h2>
                    <form
                      action="/jobs"
                      method="get"
                      onSubmit={close}
                      className="mt-4 space-y-4 px-5"
                    >
                      <FilterSelect
                        id="menu-category"
                        name="category"
                        label="Category"
                        allLabel="All categories"
                        options={categories.map((c) => ({
                          value: c.slug,
                          label: c.name,
                        }))}
                      />
                      <FilterSelect
                        id="menu-city"
                        name="city"
                        label="City"
                        allLabel="All cities"
                        options={cities.map((city) => ({
                          value: city,
                          label: city,
                        }))}
                      />
                      <FilterSelect
                        id="menu-type"
                        name="type"
                        label="Job Type"
                        allLabel="Any type"
                        options={jobTypes.map((type) => ({
                          value: type,
                          label: type,
                        }))}
                      />
                      <FilterSelect
                        id="menu-arrangement"
                        name="arrangement"
                        label="Arrangement"
                        allLabel="Any arrangement"
                        options={arrangements.map((arrangement) => ({
                          value: arrangement,
                          label: arrangement,
                        }))}
                      />
                      <FilterSelect
                        id="menu-experience"
                        name="experience"
                        label="Experience"
                        allLabel="Any experience"
                        options={experienceLevels.map((level) => ({
                          value: level,
                          label: level,
                        }))}
                      />
                      <FilterSelect
                        id="menu-education"
                        name="education"
                        label="Education"
                        allLabel="Any education"
                        options={educationLevels.map((level) => ({
                          value: level,
                          label: level,
                        }))}
                      />
                      <button type="submit" className="btn-accent w-full">
                        Search Jobs
                      </button>
                    </form>
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-slate-200 px-5 py-4">
                  {user ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:border-navy-800 hover:text-navy-900"
                    >
                      Log out
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      onClick={close}
                      className="block rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:border-navy-800 hover:text-navy-900"
                    >
                      Sign In
                    </Link>
                  )}
                  <Link
                    href={user ? "/employer/jobs/new" : "/register"}
                    onClick={close}
                    className="block rounded-lg bg-accent-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-accent-700"
                  >
                    Post a Job
                  </Link>
                </div>
              </aside>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
