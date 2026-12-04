import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { PLAN_LIST, formatPrice, type PlanInfo } from "@/lib/plans";

export const metadata: Metadata = { title: "Employer Plans & Pricing" };

/**
 * Employer pricing — Phase 7.
 *
 * Public plan cards, driven by lib/plans.ts so the prices, limits
 * and validity shown here are exactly what the employer dashboard
 * enforces. Payment is manual (JazzCash/Easypaisa transfer +
 * transaction reference, verified by an admin) — explained plainly
 * on the page. Job seekers are never charged, under any plan.
 */

function planFeatures(plan: PlanInfo): string[] {
  const features = [
    `${plan.jobLimit} active ${plan.jobLimit === 1 ? "job" : "jobs"} at a time`,
    "Admin review of every job before it goes live",
    "Applicants managed from your employer dashboard",
  ];
  if (plan.featured) {
    features.push("Every live job labelled and shown as Featured");
    features.push("Featured jobs listed first and on the homepage");
  } else if (plan.key !== "free") {
    features.push("Standard placement in job listings");
  }
  if (plan.price > 0) {
    features.push(`Valid for ${plan.days} days from activation`);
  }
  return features;
}

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Employer Plans &amp; Pricing</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
        Posting jobs on {site.name} starts free. Paid plans let you run
        more active jobs at once — and on Featured and Premium, your
        live jobs are shown as Featured. Every plan lasts{" "}
        {PLAN_LIST[1].days} days from the day it is activated.
      </p>
      <p className="mt-3 max-w-2xl rounded-xl bg-emerald-50 px-4 py-3 font-medium text-emerald-800 ring-1 ring-emerald-200">
        Job seekers never pay anything on {site.name} — not to register,
        not to apply, not ever. Plans are only for employers.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLAN_LIST.map((plan) => (
          <article
            key={plan.key}
            className={`flex flex-col rounded-2xl bg-white p-6 shadow ring-1 ${
              plan.featured
                ? "ring-2 ring-amber-400"
                : "ring-navy-200"
            }`}
          >
            {plan.featured ? (
              <span className="mb-3 w-fit rounded-md bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
                Featured placement
              </span>
            ) : null}
            <h2 className="text-lg font-extrabold text-navy-950">
              {plan.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{plan.blurb}</p>
            <p className="mt-4">
              <span className="text-3xl font-extrabold text-navy-950">
                {formatPrice(plan.price)}
              </span>
              {plan.price > 0 ? (
                <span className="text-sm font-medium text-slate-500">
                  {" "}
                  / {plan.days} days
                </span>
              ) : null}
            </p>
            <ul className="mt-4 flex-1 space-y-2 text-sm leading-relaxed text-slate-700">
              {planFeatures(plan).map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span aria-hidden className="font-bold text-emerald-600">
                    ✓
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
            {plan.price > 0 ? (
              <Link href="/employer/upgrade" className="btn-accent mt-6">
                Upgrade to {plan.name}
              </Link>
            ) : (
              <Link
                href="/register"
                className="mt-6 rounded-lg border border-navy-300 px-4 py-2.5 text-center font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white"
              >
                Start free
              </Link>
            )}
          </article>
        ))}
      </div>

      <section className="mt-10 rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
        <h2 className="text-lg font-bold text-navy-950">How payment works</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-slate-700">
          <li>
            Choose a plan on the{" "}
            <Link
              href="/employer/upgrade"
              className="font-medium text-navy-700 hover:underline"
            >
              upgrade page
            </Link>{" "}
            (employer accounts only).
          </li>
          <li>
            Send the plan price by JazzCash or Easypaisa to the number
            shown there.
          </li>
          <li>
            Enter the transaction ID from your payment receipt on the
            same page and submit.
          </li>
          <li>
            An admin verifies the payment, and your plan activates for{" "}
            {PLAN_LIST[1].days} days. If a payment cannot be verified,
            the plan is not activated.
          </li>
        </ol>
        <p className="mt-4 text-sm text-slate-600">
          New here?{" "}
          <Link
            href="/register"
            className="font-medium text-navy-700 hover:underline"
          >
            Register a free employer account
          </Link>{" "}
          first — you can upgrade at any time. Questions are answered in
          the{" "}
          <Link
            href="/faqs"
            className="font-medium text-navy-700 hover:underline"
          >
            FAQs
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
