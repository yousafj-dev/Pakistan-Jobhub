/**
 * Job status presentation — Phase 5.
 * The status values mirror the `jobs.status` check constraint in the
 * database; labels and pill colours are the friendly rendering used in
 * the employer area (job list, dashboard, job form).
 */
export interface JobStatusMeta {
  label: string;
  /** Tailwind classes for the status pill. */
  classes: string;
}

const META: Record<string, JobStatusMeta> = {
  draft: { label: "Draft", classes: "bg-slate-200 text-slate-700" },
  pending_review: {
    label: "Pending Review",
    classes: "bg-amber-100 text-amber-800",
  },
  approved: { label: "Approved", classes: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", classes: "bg-rose-100 text-rose-800" },
  paused: { label: "Paused", classes: "bg-orange-100 text-orange-800" },
  closed: { label: "Closed", classes: "bg-slate-300 text-slate-700" },
  expired: { label: "Expired", classes: "bg-slate-200 text-slate-500" },
};

export function jobStatusMeta(status: string): JobStatusMeta {
  return META[status] ?? { label: status, classes: "bg-slate-200 text-slate-700" };
}
