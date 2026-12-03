"use client";

import { useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";

/**
 * Counts one public view of an approved job — Phase 5.
 *
 * Fires the `increment_job_view` RPC once on mount. The function is
 * defined in the Phase 5 SQL (docs/supabase-phase5-policies.sql) and
 * only increments approved jobs; until that SQL is run the call fails
 * silently — view counting must never break the job page. The job
 * details page only renders approved jobs (getJob filters on it), so
 * this component never mounts for drafts or pending listings.
 */
export default function JobViewCounter({ jobId }: { jobId: string }) {
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    getSupabase()
      .rpc("increment_job_view", { jid: jobId })
      .then(
        () => undefined,
        () => undefined,
      );
  }, [jobId]);

  return null;
}
