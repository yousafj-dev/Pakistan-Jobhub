/**
 * Application status presentation — Phase 4.
 * The status values mirror the `applications.status` check constraint
 * in the database; labels and pill colours are the friendly rendering
 * used on the job details page and in My Applications.
 */
export interface ApplicationStatusMeta {
  label: string;
  /** Tailwind classes for the status pill. */
  classes: string;
}

const META: Record<string, ApplicationStatusMeta> = {
  submitted: { label: "Submitted", classes: "bg-navy-100 text-navy-800" },
  under_review: { label: "Under Review", classes: "bg-amber-100 text-amber-800" },
  shortlisted: { label: "Shortlisted", classes: "bg-sky-100 text-sky-800" },
  interview: { label: "Interview", classes: "bg-violet-100 text-violet-800" },
  selected: { label: "Selected", classes: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", classes: "bg-rose-100 text-rose-800" },
  closed: { label: "Closed", classes: "bg-slate-200 text-slate-600" },
};

export function applicationStatusMeta(status: string): ApplicationStatusMeta {
  return (
    META[status] ?? { label: status, classes: "bg-slate-200 text-slate-700" }
  );
}
