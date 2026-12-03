import { getSupabase } from "@/lib/supabase";

/**
 * Company data access — Phase 3.
 *
 * Reads from this platform's dedicated Supabase project (the
 * `employers` table). Row Level Security already limits anonymous
 * reads to verified companies; the query filters on that explicitly
 * as well. Only real companies that have registered AND passed admin
 * verification are ever listed here. No sample companies, ever.
 */
export interface Company {
  slug: string;
  name: string;
  city: string;
  province: string;
  /** Industry label shown on the card, e.g. "Banking & Finance". */
  industry: string;
  about: string;
  /** True only after an admin has verified the company. */
  verified: boolean;
}

/** Row shape returned by the employers query. */
interface EmployerRow {
  slug: string;
  company_name: string;
  city: string | null;
  province: string | null;
  industry: string | null;
  about: string | null;
  is_verified: boolean;
}

/**
 * All verified companies, read live from Supabase. On any query error
 * this returns an empty list, so the page falls back to its honest
 * empty state rather than breaking.
 */
export async function getCompanies(): Promise<Company[]> {
  const { data, error } = await getSupabase()
    .from("employers")
    .select("slug, company_name, city, province, industry, about, is_verified")
    .eq("is_verified", true)
    .order("company_name", { ascending: true });
  if (error || !data) {
    if (error) console.error("getCompanies failed:", error.message);
    return [];
  }
  return (data as unknown as EmployerRow[]).map((row) => ({
    slug: row.slug,
    name: row.company_name,
    city: row.city ?? "",
    province: row.province ?? "",
    industry: row.industry ?? "",
    about: row.about ?? "",
    verified: row.is_verified,
  }));
}

/** Case-insensitive name/industry/city search over a company list. */
export function filterCompanies(companies: Company[], q?: string): Company[] {
  const needle = q?.trim().toLowerCase();
  if (!needle) return companies;
  return companies.filter((company) =>
    `${company.name} ${company.industry} ${company.city}`
      .toLowerCase()
      .includes(needle),
  );
}
