"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import { formatAdminDate, writeAuditLog } from "@/lib/admin";

/**
 * Company verification — Phase 6.
 *
 * Lists every employer row (admins read all companies under RLS).
 * The owner is resolved from public.profiles by owner_id (auth
 * emails live in auth.users, which the client cannot read, so the
 * owner's name is what can be shown). Verify / Remove verification
 * flips employers.is_verified and writes an audit log row.
 */

interface AdminCompanyRow {
  id: string;
  owner_id: string;
  company_name: string;
  slug: string;
  website: string | null;
  city: string | null;
  province: string | null;
  industry: string | null;
  is_verified: boolean;
  plan: string;
  created_at: string;
}

export default function AdminCompanies() {
  return (
    <AdminShell active="companies" title="Companies">
      {({ user }) => <CompaniesInner adminId={user.id} />}
    </AdminShell>
  );
}

function CompaniesInner({ adminId }: { adminId: string }) {
  const [companies, setCompanies] = useState<AdminCompanyRow[] | null>(null);
  const [ownerNames, setOwnerNames] = useState<Map<string, string>>(new Map());
  const [jobCounts, setJobCounts] = useState<Map<string, number>>(new Map());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data, error: queryError } = await supabase
      .from("employers")
      .select(
        "id, owner_id, company_name, slug, website, city, province, industry, is_verified, plan, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(200);
    if (queryError) {
      setError(queryError.message);
      setCompanies([]);
      return;
    }
    const rows = (data ?? []) as AdminCompanyRow[];
    setCompanies(rows);

    if (rows.length) {
      const ownerIds = [...new Set(rows.map((r) => r.owner_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", ownerIds);
      const names = new Map<string, string>();
      for (const p of (profiles ?? []) as { id: string; full_name: string | null }[]) {
        if (p.full_name) names.set(p.id, p.full_name);
      }
      setOwnerNames(names);

      const { data: jobRows } = await supabase
        .from("jobs")
        .select("employer_id")
        .in(
          "employer_id",
          rows.map((r) => r.id),
        );
      const counts = new Map<string, number>();
      for (const j of (jobRows ?? []) as { employer_id: string }[]) {
        counts.set(j.employer_id, (counts.get(j.employer_id) ?? 0) + 1);
      }
      setJobCounts(counts);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleVerified(company: AdminCompanyRow) {
    const next = !company.is_verified;
    setBusyId(company.id);
    setNotice(null);
    setError(null);
    const { error: updateError } = await getSupabase()
      .from("employers")
      .update({ is_verified: next })
      .eq("id", company.id);
    if (updateError) {
      setError(
        `Could not update “${company.company_name}”: ${updateError.message}`,
      );
      setBusyId(null);
      return;
    }
    const audit = await writeAuditLog(
      adminId,
      next ? "company.verify" : "company.unverify",
      "employer",
      company.id,
      { company_name: company.company_name, is_verified: next },
    );
    setCompanies((prev) =>
      (prev ?? []).map((c) =>
        c.id === company.id ? { ...c, is_verified: next } : c,
      ),
    );
    setNotice(
      audit.error
        ? `“${company.company_name}” updated, but the audit log entry failed: ${audit.error}`
        : next
          ? `“${company.company_name}” is now verified and appears in the public Companies directory.`
          : `Verification removed from “${company.company_name}”.`,
    );
    setBusyId(null);
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      <section className="overflow-hidden rounded-2xl bg-white shadow ring-1 ring-violet-100">
        {companies == null ? (
          <p className="p-6 text-slate-500">Loading companies…</p>
        ) : companies.length === 0 ? (
          <p className="p-6 text-slate-500">
            No companies have registered yet. When an employer creates a
            company profile, it will appear here for verification.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {companies.map((company) => {
              const busy = busyId === company.id;
              return (
                <li key={company.id} className="p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <span
                      aria-hidden
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-100 text-lg font-bold text-violet-700"
                    >
                      {(company.company_name.trim()[0] || "C").toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-bold text-navy-950">
                        {company.company_name}
                        {company.is_verified ? (
                          <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                            Verified
                          </span>
                        ) : (
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
                            Not verified
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        Owner: {ownerNames.get(company.owner_id) ?? "Unknown"} •{" "}
                        {[company.city, company.province]
                          .filter(Boolean)
                          .join(", ") || "Location not given"}{" "}
                        • Plan: {company.plan} • {jobCounts.get(company.id) ?? 0}{" "}
                        jobs • Joined {formatAdminDate(company.created_at)}
                        {company.website ? (
                          <>
                            {" "}
                            •{" "}
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-violet-700 underline"
                            >
                              Website
                            </a>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleVerified(company)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50 ${
                        company.is_verified
                          ? "bg-slate-600 hover:bg-slate-700"
                          : "bg-violet-600 hover:bg-violet-700"
                      }`}
                    >
                      {company.is_verified
                        ? "Remove verification"
                        : "Verify company"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
