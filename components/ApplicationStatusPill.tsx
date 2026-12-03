import { applicationStatusMeta } from "@/lib/applicationStatus";

/** Small coloured pill for an application's status (Phase 4). */
export default function ApplicationStatusPill({ status }: { status: string }) {
  const meta = applicationStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}
