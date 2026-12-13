import type { JobCardData } from "@/components/JobCard";
import { getSupabase } from "@/lib/supabase";
import { effectivePlanKey, PLANS } from "@/lib/plans";

/**
 * Job data access — Phase 3.
 *
 * Reads from this platform's dedicated Supabase project. Row Level
 * Security already limits anonymous reads to jobs with
 * status = 'approved'; the queries below filter on that explicitly as
 * well. The `Job` type mirrors the `jobs` table (joined with the
 * employer's company row).
 *
 * There are deliberately NO sample jobs anywhere — the platform's
 * trust rule is that only real, admin-approved listings are ever
 * shown, so an empty database honestly renders the empty states.
 */
export interface Job {
  id: string;
  title: string;
  company: string;
  companySlug: string;
  /** Company logo image URL, when the employer set one. */
  logoUrl: string | null;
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
  /** Email / phone / WhatsApp where candidates can reach the employer directly. */
  contactInfo: string | null;
  /** Full hiring poster image URL, shown at the top of the job. */
  posterUrl: string | null;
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
    featured: job.featured,
    categorySlug: job.categorySlug,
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

/** Row shape returned by the jobs query (jobs + joined employer). */
interface JobRow {
  id: string;
  title: string;
  description: string;
  responsibilities: string | null;
  requirements: string | null;
  contact_info: string | null;
  poster_url: string | null;
  city: string;
  province: string | null;
  category_slug: string;
  job_type: string;
  arrangement: string | null;
  experience: string | null;
  education: string | null;
  salary_min: number | null;
  salary_max: number | null;
  is_featured: boolean;
  deadline: string | null;
  created_at: string;
  employers: {
    company_name: string;
    slug: string;
    logo_url: string | null;
    plan?: string | null;
    plan_expires_at?: string | null;
  } | null;
}

const JOB_COLUMNS =
  "id, title, description, responsibilities, requirements, contact_info, " +
  "poster_url, city, province, category_slug, job_type, arrangement, " +
  "experience, education, salary_min, salary_max, is_featured, deadline, " +
  "created_at, employers(company_name, slug, logo_url)";

/**
 * Same columns plus the employer's plan fields, used to work out
 * Featured placement (Phase 7). Only queried when the Phase 7 SQL
 * has added `plan_expires_at`; callers fall back to JOB_COLUMNS
 * when the database does not have the column yet.
 */
const JOB_COLUMNS_WITH_PLAN =
  "id, title, description, responsibilities, requirements, contact_info, " +
  "poster_url, city, province, category_slug, job_type, arrangement, " +
  "experience, education, salary_min, salary_max, is_featured, deadline, " +
  "created_at, employers(company_name, slug, logo_url, plan, plan_expires_at)";

/** The DB stores responsibilities/requirements as one text block;
 *  the site renders them as bullet lists, one item per line. */
function splitLines(text: string | null): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function toJob(row: JobRow): Job {
  return {
    id: row.id,
    title: row.title,
    company: row.employers?.company_name ?? "",
    companySlug: row.employers?.slug ?? "",
    logoUrl: row.employers?.logo_url ?? null,
    city: row.city,
    province: row.province ?? "",
    categorySlug: row.category_slug,
    type: row.job_type,
    arrangement: row.arrangement ?? undefined,
    experience: row.experience ?? "",
    education: row.education ?? "",
    salaryMin: row.salary_min ?? undefined,
    salaryMax: row.salary_max ?? undefined,
    description: row.description,
    responsibilities: splitLines(row.responsibilities),
    requirements: splitLines(row.requirements),
    contactInfo: row.contact_info ?? null,
    posterUrl: row.poster_url ?? null,
    deadline: row.deadline ?? "",
    postedAt: row.created_at.slice(0, 10),
    // Featured placement comes from the employer's EFFECTIVE plan
    // (Featured/Premium), not from a per-job flag — Phase 7.
    featured:
      row.employers?.plan != null
        ? PLANS[effectivePlanKey(row.employers.plan, row.employers.plan_expires_at)]
            .featured
        : row.is_featured,
  };
}

/**
 * All published (admin-approved) jobs, newest first, read live from
 * Supabase. On any query error this returns an empty list, so the
 * pages fall back to their honest "no jobs yet" state rather than
 * breaking.
 */
export async function getJobs(): Promise<Job[]> {
  const supabase = getSupabase();
  const withPlan = await supabase
    .from("jobs")
    .select(JOB_COLUMNS_WITH_PLAN)
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  if (!withPlan.error && withPlan.data) {
    return (withPlan.data as unknown as JobRow[]).map(toJob);
  }
  // Phase 7 column not in the database yet — retry without it.
  const { data, error } = await supabase
    .from("jobs")
    .select(JOB_COLUMNS)
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  if (error || !data) {
    if (error) console.error("getJobs failed:", error.message);
    return [];
  }
  return (data as unknown as JobRow[]).map(toJob);
}

/**
 * One published job by id, or undefined when it does not exist, has
 * expired, or has not been approved yet.
 */
export async function getJob(id: string): Promise<Job | undefined> {
  const supabase = getSupabase();
  const withPlan = await supabase
    .from("jobs")
    .select(JOB_COLUMNS_WITH_PLAN)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  if (!withPlan.error && withPlan.data) {
    return toJob(withPlan.data as unknown as JobRow);
  }
  const { data, error } = await supabase
    .from("jobs")
    .select(JOB_COLUMNS)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("getJob failed:", error.message);
    return undefined;
  }
  return toJob(data as unknown as JobRow);
}
