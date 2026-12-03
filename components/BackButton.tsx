"use client";

import { usePathname, useRouter } from "next/navigation";

/**
 * Slim "← Back" row shown under the header on every page EXCEPT the
 * homepage. Goes back in browser history when there is any, otherwise
 * links to the homepage. Renders nothing (not even its container) on
 * "/", so the homepage keeps its current spacing.
 */
export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/") return null;

  const onClick = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4">
      <button
        type="button"
        onClick={onClick}
        aria-label="Go back to the previous page"
        className="text-sm font-semibold text-navy-700 transition hover:text-navy-900 hover:underline"
      >
        ← Back
      </button>
    </div>
  );
}
