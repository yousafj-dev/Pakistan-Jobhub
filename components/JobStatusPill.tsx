import { jobStatusMeta } from "@/lib/jobStatus";

/** Small coloured pill for a job's status (Phase 5, employer area). */
export default function JobStatusPill({ status }: { status: string }) {
  const meta = jobStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}
