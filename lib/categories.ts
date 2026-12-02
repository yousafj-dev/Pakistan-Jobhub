/**
 * The 20 job categories from PROJECT-PLAN.md.
 * In a later phase these will be managed by the admin panel and stored
 * in the database; for the Phase 1 skeleton they live here.
 */
export interface Category {
  name: string;
  slug: string;
}

export const categories: Category[] = [
  { name: "Government & Public Sector", slug: "government-public-sector" },
  { name: "Private Sector", slug: "private-sector" },
  { name: "IT & Software", slug: "it-software" },
  { name: "Engineering", slug: "engineering" },
  { name: "Teaching & Education", slug: "teaching-education" },
  { name: "Medical & Healthcare", slug: "medical-healthcare" },
  { name: "Banking & Finance", slug: "banking-finance" },
  { name: "Accounts", slug: "accounts" },
  { name: "Sales & Marketing", slug: "sales-marketing" },
  { name: "Customer Support", slug: "customer-support" },
  { name: "Administration & HR", slug: "administration-hr" },
  { name: "Construction", slug: "construction" },
  { name: "Manufacturing", slug: "manufacturing" },
  { name: "Hospitality", slug: "hospitality" },
  { name: "Transport & Logistics", slug: "transport-logistics" },
  { name: "Media & Design", slug: "media-design" },
  { name: "Retail", slug: "retail" },
  { name: "Internships", slug: "internships" },
  { name: "Entry-Level / Fresh Graduates", slug: "entry-level" },
  { name: "Work From Home", slug: "work-from-home" },
];
