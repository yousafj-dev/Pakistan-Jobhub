"use client";

import { useEffect, useState } from "react";

type ThemeMode = "auto" | "light" | "dark";

const STORAGE_KEY = "jobhub-theme";

function systemDark(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

/** Apply a mode: "auto" follows the device, otherwise forced. */
function applyTheme(mode: ThemeMode) {
  const dark = mode === "dark" || (mode === "auto" && systemDark());
  document.documentElement.classList.toggle("dark", dark);
}

function readSavedMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "auto") return saved;
  } catch {
    // Private mode / storage blocked — fall back to auto.
  }
  return "auto";
}

const NEXT_MODE: Record<ThemeMode, ThemeMode> = {
  auto: "light",
  light: "dark",
  dark: "auto",
};

const MODE_LABEL: Record<ThemeMode, string> = {
  auto: "Auto",
  light: "Light",
  dark: "Dark",
};

/**
 * Light / dark theme switch. Default is Auto: the site follows the
 * phone or computer's own light/dark setting, and switches with it.
 * Tapping cycles Auto -> Light -> Dark -> Auto; the choice is saved.
 */
export default function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("auto");

  useEffect(() => {
    const saved = readSavedMode();
    setMode(saved);
    applyTheme(saved);
    // When the device flips light/dark and we are on Auto, follow it.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (readSavedMode() === "auto") applyTheme("auto");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const next = NEXT_MODE[mode];
  return (
    <button
      type="button"
      onClick={() => {
        setMode(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Storage blocked — the mode still applies for this visit.
        }
        applyTheme(next);
      }}
      title={`Theme: ${MODE_LABEL[mode]} — tap to switch to ${MODE_LABEL[next]}`}
      aria-label={`Theme: ${MODE_LABEL[mode]} — tap to switch to ${MODE_LABEL[next]}`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
    >
      {mode === "dark" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      )}
      {MODE_LABEL[mode]}
    </button>
  );
}
