"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Desktop header navigation with an ACTIVE-SECTION highlight (user
 * feedback: "jaha per tab ho… pta chl jay k ye chez hy" — wherever
 * the user currently is must be visibly marked). The link matching
 * the current pathname gets a filled navy pill + bold white text, so
 * the open section is obvious at a glance. A section also counts as
 * active on its sub-pages (e.g. /jobs/<id> keeps Jobs highlighted).
 */
const items = [
  { label: "Jobs", href: "/jobs" },
  { label: "Companies", href: "/companies" },
  { label: "Career Advice", href: "/career-tips" },
  { label: "Resources", href: "/help" },
  { label: "About", href: "/about" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavLinks() {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Main"
      className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[15px] font-semibold"
    >
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href + item.label}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "rounded-full bg-navy-800 px-3.5 py-1.5 font-bold text-white shadow-sm"
                : "rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-navy-50 hover:text-navy-800"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
