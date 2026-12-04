"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import EmployerGate from "@/components/employer/EmployerGate";
import type { EmployerRow } from "@/lib/employer";
import { PAYMENT_METHODS } from "@/lib/site";
import {
  PAID_PLANS,
  formatPrice,
  planOf,
  type PlanKey,
} from "@/lib/plans";

/**
 * Plan upgrade — Phase 7 (manual payment flow).
 *
 * No payment gateway: the page shows the receiving numbers from
 * lib/site.ts (PAYMENT_METHODS), the employer sends the plan price,
 * then submits the transaction reference here. The request lands in
 * public.payments as "pending"; an admin verifies it in
 * /admin/payments and only then does the plan activate.
 *
 * If the Phase 7 SQL has not been run yet, the payments table does
 * not exist — the page detects that and shows a plain "payments are
 * being set up" note instead of a broken form.
 */

interface PaymentRow {
  id: string;
  plan: string;
  amount: number;
  method: string;
  transaction_ref: string;
  status: string;
  created_at: string;
}

const STATUS_CLASSES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-rose-100 text-rose-800",
};

function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function CreateCompanyFirst() {
  return (
    <div className="empty-state mt-8">
      <p className="font-medium text-slate-600">
        Create your company profile first
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm">
        Plans belong to a company, so your company profile has to exist
        before you can upgrade it.
      </p>
      <Link href="/employer/company" className="btn-accent mt-5">
        Create Company Profile
      </Link>
    </div>
  );
}

function UpgradeInner({ employer }: { employer: EmployerRow }) {
  const current = planOf(employer);
  const [payments, setPayments] = useState<PaymentRow[] | null>(null);
  const [setupPending, setSetupPending] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [planKey, setPlanKey] = useState<PlanKey>("basic");
  const [method, setMethod] = useState(PAYMENT_METHODS[0]?.label ?? "");
  const [transactionRef, setTransactionRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedPlan =
    PAID_PLANS.find((p) => p.key === planKey) ?? PAID_PLANS[0];

  const loadPayments = useCallback(async () => {
    const { data, error: queryError } = await getSupabase()
      .from("payments")
      .select("id, plan, amount, method, transaction_ref, status, created_at")
      .eq("employer_id", employer.id)
      .order("created_at", { ascending: false });
    if (queryError) {
      // The Phase 7 SQL creates this table; until it has been run
      // the query fails and the page degrades to a plain note.
      const message = queryError.message.toLowerCase();
      if (
        message.includes("payments") ||
        queryError.code === "42P01" ||
        message.includes("does not exist") ||
        message.includes("schema cache")
      ) {
        setSetupPending(true);
        setPayments([]);
      } else {
        setLoadError(queryError.message);
        setPayments([]);
      }
      return;
    }
    setPayments((data ?? []) as unknown as PaymentRow[]);
  }, [employer.id]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    setError(null);
    const ref = transactionRef.trim();
    if (!ref) {
      setError("Enter the transaction ID / reference from your payment receipt.");
      return;
    }
    setSubmitting(true);
    const { error: insertError } = await getSupabase()
      .from("payments")
      .insert({
        employer_id: employer.id,
        plan: selectedPlan.key,
        amount: selectedPlan.price,
        method,
        transaction_ref: ref,
      });
    if (insertError) {
      setError(`Could not submit your payment: ${insertError.message}`);
      setSubmitting(false);
      return;
    }
    setTransactionRef("");
    setNotice(
      "Payment submitted. Your plan activates after the admin verifies your payment — you can follow the status below.",
    );
    await loadPayments();
    setSubmitting(false);
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Current plan */}
      <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
        <h2 className="text-lg font-bold text-navy-950">
          Your current plan: {current.name}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
          {formatPrice(current.price)}
          {current.price > 0 ? ` for ${current.days} days` : ""} • up to{" "}
          {current.jobLimit} active{" "}
          {current.jobLimit === 1 ? "job" : "jobs"} at a time
          {current.featured ? " • your live jobs are shown as Featured" : ""}
        </p>
        {employer.plan_expires_at ? (
          <p className="mt-1 text-[15px] text-slate-600">
            {current.key === employer.plan
              ? `Plan active until ${formatDate(employer.plan_expires_at)}.`
              : `Your paid plan ended on ${formatDate(employer.plan_expires_at)} — you are on the Free plan now.`}
          </p>
        ) : null}
      </section>

      {setupPending ? (
        <section className="rounded-2xl bg-amber-50 p-6 ring-1 ring-amber-200">
          <h2 className="text-lg font-bold text-amber-900">
            Payments are being set up
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-amber-800">
            Online plan payments are not open yet — the payment system
            is still being set up on our side. Please check back soon;
            your Free plan keeps working in the meantime.
          </p>
        </section>
      ) : (
        <>
          {/* How to pay */}
          <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
            <h2 className="text-lg font-bold text-navy-950">
              Step 1 — Send the payment
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
              Send the plan price to either of these numbers, then
              submit the transaction reference in Step 2.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl bg-navy-50 px-4 py-3 ring-1 ring-navy-100"
                >
                  <p className="text-sm font-semibold uppercase tracking-wide text-navy-500">
                    {m.label}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-wide text-navy-950">
                    {m.number}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Submit the reference */}
          <form
            className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200"
            onSubmit={handleSubmit}
          >
            <h2 className="text-lg font-bold text-navy-950">
              Step 2 — Tell us you paid
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="upgradePlan"
                  className="text-sm font-semibold text-navy-900"
                >
                  Plan
                </label>
                <select
                  id="upgradePlan"
                  className="input-field mt-2"
                  value={planKey}
                  onChange={(e) => setPlanKey(e.target.value as PlanKey)}
                >
                  {PAID_PLANS.map((plan) => (
                    <option key={plan.key} value={plan.key}>
                      {plan.name} — {formatPrice(plan.price)} / {plan.days}{" "}
                      days
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="upgradeMethod"
                  className="text-sm font-semibold text-navy-900"
                >
                  Paid by
                </label>
                <select
                  id="upgradeMethod"
                  className="input-field mt-2"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.label} value={m.label}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="upgradeAmount"
                  className="text-sm font-semibold text-navy-900"
                >
                  Amount
                </label>
                <input
                  id="upgradeAmount"
                  className="input-field mt-2"
                  value={formatPrice(selectedPlan.price)}
                  readOnly
                  aria-readonly="true"
                />
              </div>
            </div>
            <div className="mt-4">
              <label
                htmlFor="upgradeRef"
                className="text-sm font-semibold text-navy-900"
              >
                Transaction ID / reference *
              </label>
              <input
                id="upgradeRef"
                type="text"
                required
                placeholder="e.g. the TID from your JazzCash/Easypaisa receipt"
                className="input-field mt-2"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
              />
              <p className="mt-1.5 text-sm text-slate-500">
                Exactly as shown on your payment confirmation — the
                admin matches it against the received payment.
              </p>
            </div>

            <p className="mt-4 rounded-lg bg-navy-50 px-3 py-2 text-sm text-navy-800 ring-1 ring-navy-100">
              Your plan activates after the admin verifies your payment.
              If a payment cannot be verified, the plan is not activated.
            </p>

            {notice ? (
              <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
                {notice}
              </p>
            ) : null}
            {error ? (
              <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="btn-accent mt-5"
            >
              {submitting ? "Submitting…" : "Submit payment"}
            </button>
          </form>

          {/* History */}
          <section className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
            <h2 className="text-lg font-bold text-navy-950">
              Your payment requests
            </h2>
            {loadError ? (
              <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
                Could not load your payment history: {loadError}
              </p>
            ) : payments == null ? (
              <p className="mt-3 text-slate-500">Loading…</p>
            ) : payments.length === 0 ? (
              <p className="mt-3 text-slate-600">
                You have not submitted any payments yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"
                  >
                    <span className="font-bold capitalize text-navy-950">
                      {payment.plan}
                    </span>
                    <span className="text-slate-600">
                      {formatPrice(payment.amount)} • {payment.method}
                    </span>
                    <span className="text-sm text-slate-500">
                      Ref: {payment.transaction_ref} •{" "}
                      {formatDate(payment.created_at)}
                    </span>
                    <span
                      className={`ml-auto inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold ${STATUS_CLASSES[payment.status] ?? STATUS_CLASSES.pending}`}
                    >
                      {statusLabel(payment.status)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

/** Upgrade page body — company required, like the other tools. */
export default function EmployerUpgrade() {
  return (
    <EmployerGate>
      {({ employer }) =>
        employer ? <UpgradeInner employer={employer} /> : <CreateCompanyFirst />
      }
    </EmployerGate>
  );
}
