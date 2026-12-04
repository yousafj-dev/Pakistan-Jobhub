"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import { formatAdminDate, writeAuditLog } from "@/lib/admin";
import { PLANS, formatPrice, type PlanKey } from "@/lib/plans";

/**
 * Payment verification — Phase 7 (manual payment flow).
 *
 * Employers pay by JazzCash/Easypaisa transfer and submit the
 * transaction reference on /employer/upgrade. Those requests land
 * here as "pending". Approving one sets the payment approved and
 * activates the employer's plan for the plan's 30 days
 * (employers.plan + plan_expires_at); rejecting one only changes
 * the payment's status. Every decision writes an audit log row.
 *
 * If the Phase 7 SQL has not been run yet, the payments table does
 * not exist and this page says so plainly instead of breaking.
 */

interface AdminPaymentRow {
  id: string;
  employer_id: string;
  plan: string;
  amount: number;
  method: string;
  transaction_ref: string;
  status: string;
  created_at: string;
  reviewed_at: string | null;
  employers: { company_name: string; slug: string } | null;
}

const STATUS_CLASSES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-rose-100 text-rose-800",
};

function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/** Pending first, then newest first within each group. */
function sortPayments(rows: AdminPaymentRow[]): AdminPaymentRow[] {
  return [...rows].sort((a, b) => {
    const rank = (s: string) => (s === "pending" ? 0 : 1);
    const byStatus = rank(a.status) - rank(b.status);
    if (byStatus !== 0) return byStatus;
    return b.created_at.localeCompare(a.created_at);
  });
}

export default function AdminPayments() {
  return (
    <AdminShell active="payments" title="Payments">
      {({ user }) => <PaymentsInner adminId={user.id} />}
    </AdminShell>
  );
}

function PaymentsInner({ adminId }: { adminId: string }) {
  const [payments, setPayments] = useState<AdminPaymentRow[] | null>(null);
  const [setupPending, setSetupPending] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: queryError } = await getSupabase()
      .from("payments")
      .select(
        "id, employer_id, plan, amount, method, transaction_ref, status, created_at, reviewed_at, employers(company_name, slug)",
      )
      .order("created_at", { ascending: false })
      .limit(200);
    if (queryError) {
      const message = queryError.message.toLowerCase();
      if (
        message.includes("payments") ||
        queryError.code === "42P01" ||
        message.includes("does not exist") ||
        message.includes("schema cache")
      ) {
        setSetupPending(true);
      } else {
        setError(queryError.message);
      }
      setPayments([]);
      return;
    }
    setPayments(sortPayments((data ?? []) as unknown as AdminPaymentRow[]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function review(payment: AdminPaymentRow, approve: boolean) {
    setBusyId(payment.id);
    setNotice(null);
    setError(null);
    const supabase = getSupabase();
    const nowIso = new Date().toISOString();

    const { error: paymentError } = await supabase
      .from("payments")
      .update({
        status: approve ? "approved" : "rejected",
        reviewed_at: nowIso,
      })
      .eq("id", payment.id);
    if (paymentError) {
      setError(`Could not update this payment: ${paymentError.message}`);
      setBusyId(null);
      return;
    }

    let activationNote = "";
    if (approve) {
      const plan = PLANS[payment.plan as PlanKey] ?? PLANS.basic;
      const expiresAt = new Date(
        Date.now() + plan.days * 86_400_000,
      ).toISOString();
      const { error: employerError } = await supabase
        .from("employers")
        .update({ plan: payment.plan, plan_expires_at: expiresAt })
        .eq("id", payment.employer_id);
      if (employerError) {
        setError(
          `The payment is marked approved, but activating the plan failed: ${employerError.message} ` +
            "If this says the column does not exist, run the Phase 7 SQL (docs/supabase-phase7.sql), then set the employer's plan manually.",
        );
        setBusyId(null);
        await load();
        return;
      }
      activationNote = ` ${plan.name} is now active for ${payment.employers?.company_name ?? "the employer"} until ${formatAdminDate(expiresAt)}.`;
    }

    const audit = await writeAuditLog(
      adminId,
      approve ? "payment.approved" : "payment.rejected",
      "payment",
      payment.id,
      {
        employer_id: payment.employer_id,
        company: payment.employers?.company_name ?? null,
        plan: payment.plan,
        amount: payment.amount,
        method: payment.method,
        transaction_ref: payment.transaction_ref,
      },
    );
    setPayments((prev) =>
      sortPayments(
        (prev ?? []).map((p) =>
          p.id === payment.id
            ? {
                ...p,
                status: approve ? "approved" : "rejected",
                reviewed_at: nowIso,
              }
            : p,
        ),
      ),
    );
    setNotice(
      (approve ? "Payment approved." : "Payment rejected.") +
        activationNote +
        (audit.error
          ? ` Note: the audit log entry failed: ${audit.error}`
          : ""),
    );
    setBusyId(null);
  }

  if (setupPending) {
    return (
      <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-violet-100">
        <h2 className="text-lg font-bold text-navy-950">
          Payments are not set up yet
        </h2>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-slate-600">
          The payments table does not exist in the database yet. Run
          the Phase 7 SQL (docs/supabase-phase7.sql) in the Supabase
          SQL Editor — after that, employer payment requests will
          appear here for verification.
        </p>
      </section>
    );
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
        {payments == null ? (
          <p className="p-6 text-slate-500">Loading payments…</p>
        ) : payments.length === 0 ? (
          <p className="p-6 text-slate-500">
            No payment requests yet. When an employer pays for a plan
            and submits the transaction reference, it appears here —
            pending requests first — for verification.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {payments.map((payment) => (
              <li key={payment.id} className="p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-bold text-navy-950">
                      {payment.employers?.company_name ?? "Unknown company"}
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold ${STATUS_CLASSES[payment.status] ?? STATUS_CLASSES.pending}`}
                      >
                        {statusLabel(payment.status)}
                      </span>
                    </p>
                    <p className="mt-1 text-[15px] text-slate-600">
                      <span className="capitalize">{payment.plan}</span>{" "}
                      plan • {formatPrice(payment.amount)} •{" "}
                      {payment.method}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Transaction ref:{" "}
                      <span className="font-semibold text-slate-700">
                        {payment.transaction_ref}
                      </span>{" "}
                      • Submitted {formatAdminDate(payment.created_at)}
                      {payment.reviewed_at
                        ? ` • Reviewed ${formatAdminDate(payment.reviewed_at)}`
                        : ""}
                    </p>
                  </div>
                  {payment.status === "pending" ? (
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        disabled={busyId === payment.id}
                        onClick={() => review(payment, true)}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {busyId === payment.id ? "Working…" : "Approve"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === payment.id}
                        onClick={() => review(payment, false)}
                        className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
