import type { JobCardData } from "@/components/JobCard";

/**
 * Job data access — Phase 2.
 *
 * PHASE 3 NOTE: the database (a dedicated Supabase project for this
 * platform) arrives in Phase 3. When it does, ONLY this file changes:
 * `getJobs()` / `getJob()` will query Supabase instead of returning
 * empty results, and every page keeps working untouched. The `Job`
 * type below mirrors the planned `jobs` table.
 *
 * There are deliberately NO sample jobs here — the platform's trust
 * rule is that only real, admin-approved listings are ever shown.
 */
export interface Job {
  id: string;
  title: string;
  company: string;
  companySlug: string;
  city: string;
  province: string;
  categorySlug: string;
  /** e.g. "Full-time", "Part-time", "Contract", "Internship", "Freelance" */
  type: string;
  /** e.g. "On-site", "Remote", "Hybrid" */
  arrangement?: string;
  /** One of the experience level labels used by the jobs filter. */
  experience: string;
  /** Minimum education required, e.g. "Bachelor's". */
  education: string;
  /** PKR per month, as stated by the employer. Never invented. */
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits?: string;
  /** ISO date (YYYY-MM-DD) — applications close on this date. */
  deadline: string;
  /** ISO date (YYYY-MM-DD) the listing was published. */
  postedAt: string;
  featured?: boolean;
}

export interface JobFilters {
  q?: string;
  category?: string;
  /** Matches either the job's city or its province (the homepage
   *  search sends a single location value that can be either). */
  location?: string;
  types?: string[];
  arrangements?: string[];
  experience?: string;
  education?: string;
  /** PKR per month bounds the seeker is looking for. */
  salaryMin?: number;
  salaryMax?: number;
}

/** Ordered education levels, lowest first — used for "qualified for" matching. */
export const educationLevels = [
  "Matric",
  "Intermediate",
  "Diploma",
  "Bachelor's",
  "Master's",
  "MPhil / PhD",
] as const;

function educationRank(level: string): number {
  return educationLevels.indexOf(level as (typeof educationLevels)[number]);
}

/** Human "x days ago" label for a posting date, as used on JobCard. */
export function postedLabelFor(postedAt: string): string {
  const posted = new Date(`${postedAt}T00:00:00`);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const diffDays = Math.floor(
    (startOfToday.getTime() - posted.getTime()) / 86_400_000,
  );
  if (diffDays <= 0) return "today";
  if (diffDays === 1) return "1 day ago";
  if (diffDays < 30) return `${diffDays} days ago`;
  return `on ${posted.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

/** Map a full Job record to the shape the locked JobCard component takes. */
export function toJobCardData(job: Job): JobCardData {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    city: job.city,
    type: job.type,
    arrangement: job.arrangement,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    postedLabel: postedLabelFor(job.postedAt),
  };
}

/**
 * Pure filtering logic for the Find Jobs page. It is fully implemented
 * now; it simply has no rows to filter until Phase 3 connects the
 * database and approved listings exist.
 */
export function filterJobs(jobs: Job[], filters: JobFilters): Job[] {
  const q = filters.q?.trim().toLowerCase();
  const location = filters.location?.trim().toLowerCase();

  return jobs.filter((job) => {
    if (q) {
      const haystack =
        `${job.title} ${job.company} ${job.city} ${job.description}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (filters.category && job.categorySlug !== filters.category) {
      return false;
    }
    if (location) {
      if (
        job.city.toLowerCase() !== location &&
        job.province.toLowerCase() !== location
      ) {
        return false;
      }
    }
    if (filters.types?.length && !filters.types.includes(job.type)) {
      return false;
    }
    if (
      filters.arrangements?.length &&
      (!job.arrangement || !filters.arrangements.includes(job.arrangement))
    ) {
      return false;
    }
    if (filters.experience && job.experience !== filters.experience) {
      return false;
    }
    if (filters.education) {
      // Show jobs the seeker qualifies for: the job's required education
      // must be at or below the seeker's selected level.
      const required = educationRank(job.education);
      const seeker = educationRank(filters.education);
      if (required !== -1 && seeker !== -1 && required > seeker) return false;
      if (required === -1 && job.education !== filters.education) return false;
    }
    if (filters.salaryMin != null) {
      // The job's pay range must reach at least the seeker's minimum.
      const top = job.salaryMax ?? job.salaryMin;
      if (top == null || top < filters.salaryMin) return false;
    }
    if (filters.salaryMax != null) {
      // The job's pay range must start at or below the seeker's maximum.
      const bottom = job.salaryMin ?? job.salaryMax;
      if (bottom == null || bottom > filters.salaryMax) return false;
    }
    return true;
  });
}

/**
 * All published (admin-approved) jobs, newest first.
 * Phase 2: no database yet, so this honestly returns an empty list.
 * Phase 3: replace the body with a Supabase query — nothing else changes.
 */
export async function getJobs(): Promise<Job[]> {
  return [];
}

/**
 * One published job by id, or undefined when it does not exist, has
 * expired, or has not been approved yet.
 * Phase 3: replace the body with a Supabase query — nothing else changes.
 */
export async function getJob(id: string): Promise<Job | undefined> {
  const jobs = await getJobs();
  return jobs.find((job) => job.id === id);
}
