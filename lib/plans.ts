/**
 * Employer plans — Phase 7 (manual payment flow).
 *
 * One source of truth for the plan catalogue: prices in PKR, a
 * 30-day validity for every paid plan, and the number of ACTIVE
 * jobs each plan allows. "Active" means a job that still occupies a
 * slot: draft, pending_review, approved or paused. Closed and
 * rejected jobs do not count against the limit.
 *
 * Candidates are never part of this — job seekers are always free.
 */

export type PlanKey = "free" | "basic" | "featured" | "premium";

export interface PlanInfo {
  key: PlanKey;
  name: string;
  /** PKR for the plan period; 0 for the free plan. */
  price: number;
  /** Validity of a paid plan, in days. */
  days: number;
  /** Maximum number of simultaneously active jobs. */
  jobLimit: number;
  /** Whether this plan's jobs surface as Featured. */
  featured: boolean;
  blurb: string;
}

export const PLANS: Record<PlanKey, PlanInfo> = {
  free: {
    key: "free",
    name: "Free",
    price: 0,
    days: 30,
    jobLimit: 1,
    featured: false,
    blurb: "Start posting with one active job at a time.",
  },
  basic: {
    key: "basic",
    name: "Basic",
    price: 500,
    days: 30,
    jobLimit: 5,
    featured: false,
    blurb: "For small teams hiring for a few roles at once.",
  },
  featured: {
    key: "featured",
    name: "Featured",
    price: 1000,
    days: 30,
    jobLimit: 10,
    featured: true,
    blurb: "More active jobs, and every live job shown as Featured.",
  },
  premium: {
    key: "premium",
    name: "Premium",
    price: 2000,
    days: 30,
    jobLimit: 25,
    featured: true,
    blurb: "For employers hiring at volume — 25 active jobs, all Featured.",
  },
};

/** Plans in display order, cheapest first. */
export const PLAN_LIST: PlanInfo[] = [
  PLANS.free,
  PLANS.basic,
  PLANS.featured,
  PLANS.premium,
];

/** Paid plans an employer can buy (everything except Free). */
export const PAID_PLANS: PlanInfo[] = PLAN_LIST.filter((p) => p.price > 0);

/** Job statuses that occupy one of the plan's active-job slots. */
export const ACTIVE_JOB_STATUSES = [
  "draft",
  "pending_review",
  "approved",
  "paused",
] as const;

export function isActiveJobStatus(status: string): boolean {
  return (ACTIVE_JOB_STATUSES as readonly string[]).includes(status);
}

function isPlanKey(value: string): value is PlanKey {
  return value in PLANS;
}

/**
 * The plan an employer is EFFECTIVELY on right now: a paid plan
 * whose expiry has passed falls back to Free. `plan_expires_at` is
 * optional because the column only exists once the Phase 7 SQL has
 * been run — a paid plan with no recorded expiry is treated as
 * active (only the admin approval flow sets paid plans, and it
 * always sets an expiry with them).
 */
export function effectivePlanKey(
  plan: string,
  planExpiresAt?: string | null,
): PlanKey {
  if (!isPlanKey(plan) || plan === "free") return "free";
  if (planExpiresAt) {
    const expiry = Date.parse(planExpiresAt);
    if (!Number.isNaN(expiry) && expiry <= Date.now()) return "free";
  }
  return plan;
}

/** Effective plan details for an employer row (or row-shaped data). */
export function planOf(employer: {
  plan: string;
  plan_expires_at?: string | null;
}): PlanInfo {
  return PLANS[effectivePlanKey(employer.plan, employer.plan_expires_at)];
}

/** True when the employer's effective plan gives Featured placement. */
export function isFeaturedPlan(employer: {
  plan: string;
  plan_expires_at?: string | null;
}): boolean {
  return planOf(employer).featured;
}

/** "Rs 1,000" style price label. */
export function formatPrice(price: number): string {
  if (price === 0) return "Free";
  return `Rs ${price.toLocaleString("en-PK")}`;
}
