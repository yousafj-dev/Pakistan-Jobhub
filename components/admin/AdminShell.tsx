"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { getSupabase } from "@/lib/supabase";
import AdminGate, { type AdminContext } from "@/components/admin/AdminGate";

/**
 * Admin panel frame — Phase 6.
 *
 * The layout follows the user's locked reference dashboard: a white
 * sidebar with the brand mark at the top and a purple filled pill
 * for the active section, a slim top bar carrying the page title
 * and the signed-in admin's name, and white rounded cards with soft
 * shadows on a gentle lavender backdrop. On small screens the
 * sidebar collapses into a horizontal scroll nav above the content.
 */

export type AdminSection =
  | "dashboard"
  | "jobs"
  | "companies"
  | "payments"
  | "applications"
  | "reports"
  | "messages"
  | "users"
  | "categories";

const NAV_ITEMS: {
  key: AdminSection;
  label: string;
  href: string;
  icon: React.ReactNode;
}[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: "/admin",
    icon: (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
      </>
    ),
  },
  {
    key: "jobs",
    label: "Jobs Moderation",
    href: "/admin/jobs",
    icon: (
      <>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <path d="m9 13 2 2 4-4" />
      </>
    ),
  },
  {
    key: "companies",
    label: "Companies",
    href: "/admin/companies",
    icon: (
      <>
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-4h6v4" />
      </>
    ),
  },
  {
    key: "payments",
    label: "Payments",
    href: "/admin/payments",
    icon: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
        <path d="M6 15h4" />
      </>
    ),
  },
  {
    key: "applications",
    label: "Applications",
    href: "/admin/applications",
    icon: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M9 13h6" />
        <path d="M9 17h6" />
      </>
    ),
  },
  {
    key: "reports",
    label: "Reports",
    href: "/admin/reports",
    icon: (
      <>
        <path d="M4 21V4" />
        <path d="M4 4h13l-2.5 4L17 12H4" />
      </>
    ),
  },
  {
    key: "messages",
    label: "Messages",
    href: "/admin/messages",
    icon: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </>
    ),
  },
  {
    key: "users",
    label: "Users",
    href: "/admin/users",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" />
        <path d="M16 5.2a3.5 3.5 0 0 1 0 5.6" />
        <path d="M17.5 15.3c2 .6 3.4 2.1 4 4.7" />
      </>
    ),
  },
  {
    key: "categories",
    label: "Categories",
    href: "/admin/categories",
    icon: (
      <>
        <path d="M4 4h7v7H4z" />
        <path d="M13 4h7v7h-7z" />
        <path d="M4 13h7v7H4z" />
        <path d="M13 13h7v7h-7z" />
      </>
    ),
  },
];

/**
 * Unread contact-message count for the Messages nav entry. Runs
 * inside the admin gate, so the session is present and RLS (admin
 * read) applies. Renders nothing when there are no new messages
 * or the Phase 8 table has not been created yet.
 */
function NewMessagesBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { count: total } = await getSupabase()
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .eq("status", "new");
      if (!cancelled && total) setCount(total);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!count) return null;
  return (
    <span className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-xs font-bold text-white">
      {count}
    </span>
  );
}

function NavIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export default function AdminShell({
  active,
  title,
  children,
}: {
  active: AdminSection;
  title: string;
  children: (ctx: AdminContext) => React.ReactNode;
}) {
  return (
    <main className="w-full bg-[#efeafd]">
      <div className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-4 lg:py-8">
        <AdminGate>
          {({ user, profile }) => {
            const adminName =
              profile.full_name?.trim() || user.email || "Admin";
            const initial = (adminName[0] || "A").toUpperCase();
            return (
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                {/* Sidebar */}
                <aside className="shrink-0 rounded-2xl bg-white p-4 shadow ring-1 ring-violet-100 lg:sticky lg:top-24 lg:w-60">
                  <div className="flex items-center gap-2.5 px-1">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-base font-extrabold text-white">
                      {site.name.charAt(0)}
                    </span>
                    <span className="leading-tight">
                      <span className="block font-extrabold tracking-tight text-navy-950">
                        {site.name}
                      </span>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-violet-500">
                        Admin Panel
                      </span>
                    </span>
                  </div>
                  <nav
                    aria-label="Admin"
                    className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
                  >
                    {NAV_ITEMS.map((item) => {
                      const isActive = item.key === active;
                      return (
                        <Link
                          key={item.key}
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                            isActive
                              ? "bg-violet-600 text-white shadow-sm"
                              : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                          }`}
                        >
                          <NavIcon>{item.icon}</NavIcon>
                          {item.label}
                          {item.key === "messages" ? <NewMessagesBadge /> : null}
                        </Link>
                      );
                    })}
                  </nav>
                </aside>

                {/* Content column */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3.5 shadow ring-1 ring-violet-100">
                    <h1 className="text-xl font-extrabold tracking-tight text-navy-950">
                      {title}
                    </h1>
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white"
                      >
                        {initial}
                      </span>
                      <span className="leading-tight">
                        <span className="block max-w-[12rem] truncate text-sm font-bold text-navy-950">
                          {adminName}
                        </span>
                        <span className="block text-xs font-semibold text-violet-500">
                          Administrator
                        </span>
                      </span>
                    </span>
                  </div>
                  <div className="mt-4">{children({ user, profile })}</div>
                </div>
              </div>
            );
          }}
        </AdminGate>
      </div>
    </main>
  );
}
