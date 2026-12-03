"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { ensureProfile } from "@/lib/profile";
import { isAdminProfile, type AdminProfile } from "@/lib/admin";

export interface AdminContext {
  user: User;
  profile: AdminProfile;
}

type GateState =
  | { kind: "loading" }
  | { kind: "notAdmin" }
  | { kind: "ready"; user: User; profile: AdminProfile };

/**
 * Access gate for the whole /admin area — Phase 6.
 *
 * Same client-side pattern as the employer gate: the session lives
 * in the browser, so signed-out visitors are redirected to /login,
 * and a signed-in account that is not flagged admin (profiles.role
 * = 'admin' or profiles.is_admin = true) sees a plain "Admins only"
 * note. Row Level Security remains the real enforcement — every
 * admin query and write is separately authorised by the
 * public.is_admin() policies in the database.
 */
export default function AdminGate({
  children,
}: {
  children: (ctx: AdminContext) => React.ReactNode;
}) {
  const router = useRouter();
  const [state, setState] = useState<GateState>({ kind: "loading" });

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
        .select("id, role, full_name, is_admin")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;
      if (!isAdminProfile(profile)) {
        setState({ kind: "notAdmin" });
        return;
      }
      setState({
        kind: "ready",
        user,
        profile: profile as AdminProfile,
      });
    })();
    return () => {
      active = false;
    };
  }, [router]);

  if (state.kind === "loading") {
    return (
      <div className="rounded-2xl bg-white p-6 shadow ring-1 ring-violet-100">
        <p className="text-slate-600">Loading the admin panel…</p>
      </div>
    );
  }

  if (state.kind === "notAdmin") {
    return (
      <div className="empty-state">
        <p className="font-medium text-slate-600">Admins only</p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          This area is restricted to the site administrators. Your
          account does not have admin access, so there is nothing here
          for it to manage.
        </p>
        <Link href="/" className="btn-primary mt-5">
          Back to the homepage
        </Link>
      </div>
    );
  }

  return <>{children({ user: state.user, profile: state.profile })}</>;
}
