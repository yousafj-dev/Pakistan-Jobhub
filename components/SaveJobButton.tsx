"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

/**
 * Save / bookmark toggle for a job — Phase 4.
 *
 * Only signed-in candidates see it; everyone else gets nothing (the
 * job details page and job cards stay clean for visitors and
 * employers). State is read from `saved_jobs`, whose policy restricts
 * every row to its owner, and toggling inserts or deletes that row.
 */
export default function SaveJobButton({
  jobId,
  variant = "card",
}: {
  jobId: string;
  variant?: "card" | "details";
}) {
  const [userId, setUserId] = useState<string | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user ?? null;
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (!active || profile?.role !== "candidate") return;

      setUserId(user.id);
      const { data: row } = await supabase
        .from("saved_jobs")
        .select("job_id")
        .eq("user_id", user.id)
        .eq("job_id", jobId)
        .maybeSingle();
      if (!active) return;
      setSaved(Boolean(row));
    })();
    return () => {
      active = false;
    };
  }, [jobId]);

  async function toggle() {
    if (!userId || saved === null || busy) return;
    const next = !saved;
    setBusy(true);
    setSaved(next); // optimistic; reverted below if the write fails

    const supabase = getSupabase();
    const { error } = next
      ? await supabase
          .from("saved_jobs")
          .insert({ user_id: userId, job_id: jobId })
      : await supabase
          .from("saved_jobs")
          .delete()
          .eq("user_id", userId)
          .eq("job_id", jobId);

    if (error) setSaved(!next);
    setBusy(false);
  }

  if (!userId || saved === null) return null;

  const sizing =
    variant === "details" ? "px-4 py-2 text-sm" : "px-3 py-1.5 text-sm";
  const stateClasses = saved
    ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
    : "border-slate-300 text-slate-600 hover:border-navy-400 hover:text-navy-800";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 rounded-lg border font-semibold transition disabled:opacity-60 ${sizing} ${stateClasses}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden
      >
        <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
      {saved ? "Saved" : "Save job"}
    </button>
  );
}
