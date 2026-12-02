/**
 * Company data access — Phase 2.
 *
 * PHASE 3 NOTE: like lib/jobs.ts, this is the single file that changes
 * when the dedicated Supabase database arrives in Phase 3. Until then
 * it honestly returns an empty list — only real companies that have
 * registered AND passed admin verification will ever be listed here.
 * No sample companies, ever.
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

/**
 * All verified companies.
 * Phase 3: replace the body with a Supabase query — nothing else changes.
 */
export async function getCompanies(): Promise<Company[]> {
  return [];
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
