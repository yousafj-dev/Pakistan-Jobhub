import { getSupabase } from "@/lib/supabase";

/**
 * Employer data helpers — Phase 5.
 * The `EmployerRow` type mirrors the `employers` table. Every query
 * runs through the shared Supabase client, so Row Level Security is
 * what actually scopes an employer to their own company row.
 */
export interface EmployerRow {
  id: string;
  owner_id: string;
  company_name: string;
  slug: string;
  website: string | null;
  city: string | null;
  province: string | null;
  industry: string | null;
  about: string | null;
  logo_url: string | null;
  is_verified: boolean;
  plan: string;
  /** Phase 7 column — absent until docs/supabase-phase7.sql is run. */
  plan_expires_at?: string | null;
  created_at: string;
}

const EMPLOYER_COLUMNS =
  "id, owner_id, company_name, slug, website, city, province, industry, " +
  "about, logo_url, is_verified, plan, created_at";

/**
 * The signed-in user's company row, or null when they have not created
 * one yet. `employers` has no unique constraint on owner_id, so this
 * takes the earliest row and the company form's check-then-write logic
 * keeps it to one company per owner.
 *
 * The query first asks for the Phase 7 `plan_expires_at` column; if
 * the database does not have it yet (the Phase 7 SQL has not been
 * run), it retries with the base columns so employer tools keep
 * working and simply show no expiry.
 */
export async function fetchMyEmployer(
  userId: string,
): Promise<EmployerRow | null> {
  const supabase = getSupabase();
  const withExpiry = await supabase
    .from("employers")
    .select(`${EMPLOYER_COLUMNS}, plan_expires_at`)
    .eq("owner_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!withExpiry.error) {
    return (withExpiry.data as unknown as EmployerRow | null) ?? null;
  }
  const { data } = await supabase
    .from("employers")
    .select(EMPLOYER_COLUMNS)
    .eq("owner_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return (data as unknown as EmployerRow | null) ?? null;
}

/** URL slug for a company name: lowercase, words joined with hyphens. */
export function slugifyCompanyName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "company";
}

/**
 * Is this slug free for a company other than `exceptId`? Used by the
 * company form to warn about (and suggest around) slug conflicts
 * before the database's unique constraint has to reject the write.
 */
export async function isSlugTaken(
  slug: string,
  exceptId?: string,
): Promise<boolean> {
  let query = getSupabase().from("employers").select("id").eq("slug", slug);
  if (exceptId) query = query.neq("id", exceptId);
  const { data } = await query.limit(1);
  return (data?.length ?? 0) > 0;
}

/** First free "<base>-N" variant of a slug, for conflict suggestions. */
export async function suggestFreeSlug(base: string): Promise<string> {
  for (let n = 2; n <= 50; n++) {
    const candidate = `${base}-${n}`;
    if (!(await isSlugTaken(candidate))) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/** Options for a select, keeping a stored value that is not in the
 *  standard list selectable instead of silently dropping it. */
export function optionsWithCurrent(
  list: readonly string[],
  current: string,
): string[] {
  return current && !list.includes(current) ? [current, ...list] : [...list];
}
