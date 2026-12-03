"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import { formatAdminDate } from "@/lib/admin";

/**
 * Users list — Phase 6 (read-only).
 *
 * Every public.profiles row: name, role, city and the date the
 * account joined. Deliberately read-only — roles and admin flags
 * are only ever changed deliberately in the database, never from a
 * casual panel toggle.
 */

interface AdminUserRow {
  id: string;
  full_name: string | null;
  role: string;
  city: string | null;
  province: string | null;
  is_admin: boolean;
  created_at: string;
}

const ROLE_CLASSES: Record<string, string> = {
  candidate: "bg-navy-100 text-navy-800",
  employer: "bg-sky-100 text-sky-800",
  admin: "bg-violet-100 text-violet-800",
};

export default function AdminUsers() {
  return (
    <AdminShell active="users" title="Users">
      {() => <UsersInner />}
    </AdminShell>
  );
}

function UsersInner() {
  const [users, setUsers] = useState<AdminUserRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error: queryError } = await getSupabase()
        .from("profiles")
        .select("id, full_name, role, city, province, is_admin, created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (!active) return;
      if (queryError) {
        setError(queryError.message);
        setUsers([]);
        return;
      }
      setUsers((data ?? []) as AdminUserRow[]);
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}
      <section className="overflow-hidden rounded-2xl bg-white shadow ring-1 ring-violet-100">
        {users == null ? (
          <p className="p-6 text-slate-500">Loading users…</p>
        ) : users.length === 0 ? (
          <p className="p-6 text-slate-500">
            No user accounts exist yet. Registered job seekers and
            employers will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {users.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center gap-3 p-5">
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-base font-bold text-violet-700"
                >
                  {(user.full_name?.trim()[0] || "U").toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-navy-950">
                    {user.full_name?.trim() || "Unnamed user"}
                    {user.is_admin ? (
                      <span className="ml-2 rounded-md bg-violet-600 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                        Admin
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {[user.city, user.province].filter(Boolean).join(", ") ||
                      "Location not given"}{" "}
                    • Joined {formatAdminDate(user.created_at)}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold capitalize ${ROLE_CLASSES[user.role] ?? ROLE_CLASSES.candidate}`}
                >
                  {user.role}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
