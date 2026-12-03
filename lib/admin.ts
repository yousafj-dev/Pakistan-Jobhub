import { getSupabase } from "@/lib/supabase";

/**
 * Admin data helpers — Phase 6.
 *
 * Everything here runs through the shared Supabase client as the
 * signed-in admin; Row Level Security (the public.is_admin()
 * policies) is what actually authorises the reads and writes. The
 * admin panel never invents numbers — every count and list comes
 * from real rows, and an empty database honestly shows zeros.
 */

export interface AdminProfile {
  id: string;
  role: string;
  full_name: string | null;
  is_admin: boolean;
}

/** A profiles row counts as admin when either flag says so. */
export function isAdminProfile(
  profile: Pick<AdminProfile, "role" | "is_admin"> | null | undefined,
): boolean {
  return !!profile && (profile.role === "admin" || profile.is_admin === true);
}

/**
 * Write one row to the admin audit log. Called after every admin
 * action (job moderation, company verification, report status
 * changes, category edits). Best effort by design: the action itself
 * has already been applied when this runs, so a logging failure is
 * reported to the console rather than masking a successful action —
 * but callers surface it in the UI when it happens.
 */
export async function writeAuditLog(
  adminId: string,
  action: string,
  targetType: string,
  targetId: string,
  details?: Record<string, unknown>,
): Promise<{ error: string | null }> {
  const { error } = await getSupabase()
    .from("admin_audit_logs")
    .insert({
      admin_id: adminId,
      action,
      target_type: targetType,
      target_id: targetId,
      details: details ?? null,
    });
  if (error) {
    console.error("writeAuditLog failed:", error.message);
    return { error: error.message };
  }
  return { error: null };
}

/** "3 Dec 2026" style date for admin lists (date part of a timestamp). */
export function formatAdminDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** URL slug for a category name: lowercase, words joined with hyphens. */
export function slugifyCategoryName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "category";
}
