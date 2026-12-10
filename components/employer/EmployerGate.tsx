"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { ensureProfile } from "@/lib/profile";
import { fetchMyEmployer, type EmployerRow } from "@/lib/employer";

export interface EmployerContext {
  user: User;
  /** The user's company row, or null when not created yet. */
  employer: EmployerRow | null;
  reloadEmployer: () => Promise<void>;
}

type GateState =
  | { kind: "loading" }
  | { kind: "wrongRole" }
  | { kind: "ready"; user: User; employer: EmployerRow | null };

/**
 * Access gate for the whole /employer area — Phase 5.
 *
 * The session lives in the browser, so gating is client-side (the
 * pattern the profile and applications pages already use): signed-out
 * visitors are redirected to /login, and a signed-in account whose
 * profiles.role is not "employer" or "admin" sees a plain note instead
 * of the tools. Admins can post jobs too (10 Dec 2026) — they create
 * a company the same way, and the database rules already allow an
 * owner to insert their own company and jobs regardless of role.
 * Row Level Security remains the real enforcement — this gate only
 * decides what to render. Children receive the user and their
 * company row (null until they create one) as a render prop.
 */
export default function EmployerGate({
  children,
}: {
  children: (ctx: EmployerContext) => React.ReactNode;
}) {
  const router = useRouter();
  const [state, setState] = useState<GateState>({ kind: "loading" });
  const [userId, setUserId] = useState<string | null>(null);

  const reloadEmployer = useCallback(async () => {
    if (!userId) return;
    const employer = await fetchMyEmployer(userId);
    setState((prev) =>
      prev.kind === "ready" ? { ...prev, employer } : prev,
    );
  }, [userId]);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user ?? null;
      if (!user) {
        router.replace("/login");
        return;
      }
      await ensureProfile(user);
      if (!active) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;
      if (profile?.role !== "employer" && profile?.role !== "admin") {
        setState({ kind: "wrongRole" });
        return;
      }

      const employer = await fetchMyEmployer(user.id);
      if (!active) return;
      setUserId(user.id);
      setState({ kind: "ready", user, employer });
    })();
    return () => {
      active = false;
    };
  }, [router]);

  if (state.kind === "loading") {
    return (
      <div className="job-card mt-8">
        <p className="text-slate-600">Loading your employer tools…</p>
      </div>
    );
  }

  if (state.kind === "wrongRole") {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-slate-600">Employer accounts only</p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          This area is for companies posting jobs. Your account is
          registered as a job seeker, so these tools are not available on
          it. If you hire for a company, register a separate employer
          account.
        </p>
        <Link href="/jobs" className="btn-primary mt-5">
          Browse jobs instead
        </Link>
      </div>
    );
  }

  return (
    <>{children({ user: state.user, employer: state.employer, reloadEmployer })}</>
  );
}
