"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

/**
 * Header auth state — Phase 3, candidate links added in Phase 4.
 * Signed out: Sign In + Post a Job (as before). Signed in: the user's
 * initial in a circle + their name (linking to My Profile), Post a
 * Job stays, and a Log out button replaces Sign In. Signed-in
 * candidates also get My Applications and Saved Jobs links, and
 * employers get an Employer Dashboard link (Phase 5), and admins
 * (role 'admin' or is_admin) get an Admin Panel link (Phase 6). The
 * display name and role come from the public.profiles row, falling
 * back to the auth metadata / email.
 */
export default function AuthNav() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState<string>("");
  const [role, setRole] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    let active = true;

    async function resolveUser(nextUser: User | null) {
      if (!active) return;
      setUser(nextUser);
      if (!nextUser) {
        setDisplayName("");
        setRole("");
        setIsAdmin(false);
        setLoaded(true);
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("full_name, role, is_admin")
        .eq("id", nextUser.id)
        .maybeSingle();
      if (!active) return;
      const meta = (nextUser.user_metadata ?? {}) as { full_name?: string };
      setDisplayName(
        data?.full_name?.trim() ||
          meta.full_name?.trim() ||
          nextUser.email ||
          "",
      );
      setRole(data?.role ?? "");
      setIsAdmin(data?.is_admin === true);
      setLoaded(true);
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
    router.push("/");
    router.refresh();
  }

  // Signed in: go straight to the job form (the EmployerGate there
  // allows employer + admin; a job seeker sees its plain note).
  // Signed out: register first, as before.
  const postAJob = (
    <Link
      href={user ? "/employer/jobs/new" : "/register"}
      className="rounded-lg bg-accent-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-accent-700"
    >
      Post a Job
    </Link>
  );

  // Until the session check finishes, render the signed-out state so
  // the header never flashes an empty gap.
  if (!loaded || !user) {
    return (
      <div className="ml-auto flex items-center gap-4 text-sm font-semibold">
        <Link
          href="/login"
          className="text-slate-700 transition hover:text-navy-800"
        >
          Sign In
        </Link>
        {postAJob}
      </div>
    );
  }

  const initial = (displayName.trim()[0] || "U").toUpperCase();

  return (
    <div className="ml-auto flex items-center gap-4 text-sm font-semibold">
      {role === "candidate" ? (
        <>
          <Link
            href="/my/applications"
            className="hidden text-slate-700 transition hover:text-navy-800 lg:inline"
          >
            My Applications
          </Link>
          <Link
            href="/my/saved"
            className="hidden text-slate-700 transition hover:text-navy-800 lg:inline"
          >
            Saved Jobs
          </Link>
        </>
      ) : null}
      {role === "employer" ? (
        <Link
          href="/employer"
          className="hidden text-slate-700 transition hover:text-navy-800 lg:inline"
        >
          Employer Dashboard
        </Link>
      ) : null}
      {role === "admin" || isAdmin ? (
        <Link
          href="/admin"
          className="hidden font-bold text-violet-700 transition hover:text-violet-900 lg:inline"
        >
          Admin Panel
        </Link>
      ) : null}
      <Link
        href="/profile"
        className="flex items-center gap-2"
        title={user.email ?? undefined}
      >
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-700 text-sm font-bold text-white"
        >
          {initial}
        </span>
        <span className="max-w-[10rem] truncate text-slate-700">
          {displayName}
        </span>
      </Link>
      {postAJob}
      <button
        type="button"
        onClick={handleLogout}
        className="text-slate-700 transition hover:text-navy-800"
      >
        Log out
      </button>
    </div>
  );
}
