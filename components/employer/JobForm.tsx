"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { categories } from "@/lib/categories";
import { cities, provinces } from "@/lib/locations";
import { educationLevels } from "@/lib/jobs";
import { optionsWithCurrent, type EmployerRow } from "@/lib/employer";
import { isActiveJobStatus, planOf } from "@/lib/plans";
import { isAdminProfile } from "@/lib/admin";
import EmployerGate from "@/components/employer/EmployerGate";
import JobStatusPill from "@/components/JobStatusPill";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const ARRANGEMENTS = ["On-site", "Remote", "Hybrid"];
// Mirrors the experience labels used by the Find Jobs filter.
const EXPERIENCE_LEVELS = ["Fresh / Entry-level", "1–2 years", "3–5 years", "5+ years"];

interface JobRow {
  id: string;
  employer_id: string;
  category_slug: string;
  title: string;
  description: string;
  responsibilities: string | null;
  requirements: string | null;
  contact_info: string | null;
  poster_url: string | null;
  city: string;
  province: string | null;
  job_type: string;
  arrangement: string;
  experience: string | null;
  education: string | null;
  salary_min: number | null;
  salary_max: number | null;
  status: string;
  deadline: string | null;
}

function CreateCompanyFirst() {
  return (
    <div className="empty-state mt-8">
      <p className="font-medium text-slate-600">
        Create your company profile first
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm">
        Jobs are posted under a company, so your company profile has to
        exist before you can post a job.
      </p>
      <Link href="/employer/company" className="btn-accent mt-5">
        Create Company Profile
      </Link>
    </div>
  );
}

function PlanLimitReached({
  employer,
  used,
}: {
  employer: EmployerRow;
  used: number;
}) {
  const plan = planOf(employer);
  return (
    <div className="empty-state mt-8">
      <p className="font-medium text-slate-600">
        Your {plan.name} plan's job limit is reached
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm">
        You already have {used} of {plan.jobLimit} active{" "}
        {plan.jobLimit === 1 ? "job" : "jobs"} (drafts, jobs in review,
        live and paused jobs all count). Close one of your existing
        jobs, or upgrade your plan to post another. Editing your
        existing jobs is not affected.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href="/employer/upgrade" className="btn-accent">
          Upgrade plan
        </Link>
        <Link href="/employer/jobs" className="btn-primary">
          Manage my jobs
        </Link>
      </div>
    </div>
  );
}

function JobFormInner({
  employer,
  jobId,
}: {
  employer: EmployerRow;
  jobId?: string;
}) {
  const router = useRouter();
  const isEdit = Boolean(jobId);

  // Phase 7 plan limit — create mode only. Editing an existing job
  // never counts as a new slot, so it is never blocked. Admins post
  // as many jobs as they want — the plan limit never applies to them.
  const [limitState, setLimitState] = useState<
    | { kind: "checking" }
    | { kind: "ok" }
    | { kind: "reached"; used: number }
  >(isEdit ? { kind: "ok" } : { kind: "checking" });
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (isEdit) return;
    let active = true;
    (async () => {
      const { data: profile } = await getSupabase()
        .from("profiles")
        .select("role, is_admin")
        .eq("id", employer.owner_id)
        .maybeSingle();
      if (!active) return;
      if (isAdminProfile(profile)) {
        setIsAdmin(true);
        setLimitState({ kind: "ok" });
        return;
      }
      const { data } = await getSupabase()
        .from("jobs")
        .select("status")
        .eq("employer_id", employer.id);
      if (!active) return;
      const used = ((data ?? []) as { status: string }[]).filter((j) =>
        isActiveJobStatus(j.status),
      ).length;
      setLimitState(
        used >= planOf(employer).jobLimit
          ? { kind: "reached", used }
          : { kind: "ok" },
      );
    })();
    return () => {
      active = false;
    };
  }, [isEdit, employer]);

  const [loadingJob, setLoadingJob] = useState(isEdit);
  const [jobMissing, setJobMissing] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [description, setDescription] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [requirements, setRequirements] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [jobType, setJobType] = useState("Full-time");
  const [arrangement, setArrangement] = useState("On-site");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [deadline, setDeadline] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Which save button was pressed — read synchronously at submit time.
  const chosenStatus = useRef<"draft" | "pending_review">("pending_review");

  useEffect(() => {
    if (!jobId) return;
    let active = true;
    (async () => {
      const { data } = await getSupabase()
        .from("jobs")
        .select(
          "id, employer_id, category_slug, title, description, responsibilities, requirements, contact_info, poster_url, city, province, job_type, arrangement, experience, education, salary_min, salary_max, status, deadline",
        )
        .eq("id", jobId)
        .eq("employer_id", employer.id)
        .maybeSingle();
      if (!active) return;
      const job = data as unknown as JobRow | null;
      if (!job) {
        setJobMissing(true);
        setLoadingJob(false);
        return;
      }
      setCurrentStatus(job.status);
      setTitle(job.title);
      setCategorySlug(job.category_slug);
      setDescription(job.description);
      setResponsibilities(job.responsibilities ?? "");
      setRequirements(job.requirements ?? "");
      setContactInfo(job.contact_info ?? "");
      setPosterUrl(job.poster_url ?? "");
      setCity(job.city);
      setProvince(job.province ?? "");
      setJobType(job.job_type);
      setArrangement(job.arrangement);
      setExperience(job.experience ?? "");
      setEducation(job.education ?? "");
      setSalaryMin(job.salary_min != null ? String(job.salary_min) : "");
      setSalaryMax(job.salary_max != null ? String(job.salary_max) : "");
      setDeadline(job.deadline ?? "");
      setLoadingJob(false);
    })();
    return () => {
      active = false;
    };
  }, [jobId, employer.id]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const min = salaryMin.trim() ? Number(salaryMin) : null;
    const max = salaryMax.trim() ? Number(salaryMax) : null;
    if (min != null && (Number.isNaN(min) || min < 0)) {
      setError("Minimum salary must be a number (PKR per month).");
      return;
    }
    if (max != null && (Number.isNaN(max) || max < 0)) {
      setError("Maximum salary must be a number (PKR per month).");
      return;
    }
    if (min != null && max != null && max < min) {
      setError("Maximum salary cannot be less than the minimum salary.");
      return;
    }

    setSaving(true);

    // Re-check the plan limit at save time for new jobs, so two
    // tabs open at once cannot slip past it. Admins are never limited.
    if (!jobId && !isAdmin) {
      const { data: statusRows } = await getSupabase()
        .from("jobs")
        .select("status")
        .eq("employer_id", employer.id);
      const used = ((statusRows ?? []) as { status: string }[]).filter(
        (j) => isActiveJobStatus(j.status),
      ).length;
      if (used >= planOf(employer).jobLimit) {
        setLimitState({ kind: "reached", used });
        setSaving(false);
        return;
      }
    }

    // A chosen poster photo uploads first; its public link is saved with the job.
    let finalPosterUrl = posterUrl.trim() || null;
    if (posterFile) {
      if (posterFile.size > 5 * 1024 * 1024) {
        setError("Poster photo must be under 5 MB.");
        setSaving(false);
        return;
      }
      const ext = (posterFile.name.split(".").pop() || "png").toLowerCase();
      const path = `${employer.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await getSupabase().storage
        .from("job-posters")
        .upload(path, posterFile, {
          contentType: posterFile.type || undefined,
        });
      if (uploadError) {
        setError(`Could not upload the poster photo: ${uploadError.message}`);
        setSaving(false);
        return;
      }
      finalPosterUrl = getSupabase().storage
        .from("job-posters")
        .getPublicUrl(path).data.publicUrl;
      setPosterUrl(finalPosterUrl);
    }

    const payload = {
      employer_id: employer.id,
      category_slug: categorySlug,
      title: title.trim(),
      description: description.trim(),
      responsibilities: responsibilities.trim() || null,
      requirements: requirements.trim() || null,
      contact_info: contactInfo.trim() || null,
      poster_url: finalPosterUrl,
      city,
      province: province || null,
      job_type: jobType,
      arrangement,
      experience: experience || null,
      education: education || null,
      salary_min: min,
      salary_max: max,
      deadline: deadline || null,
      status: chosenStatus.current,
    };

    const supabase = getSupabase();
    const { error: writeError } = jobId
      ? await supabase.from("jobs").update(payload).eq("id", jobId)
      : await supabase.from("jobs").insert(payload);

    if (writeError) {
      setError(
        `Could not save the job: ${writeError.message}`,
      );
      setSaving(false);
      return;
    }

    router.push("/employer/jobs");
    router.refresh();
  }

  if (!isEdit && limitState.kind === "checking") {
    return (
      <div className="job-card mt-8">
        <p className="text-slate-600">Checking your plan…</p>
      </div>
    );
  }

  if (!isEdit && limitState.kind === "reached") {
    return <PlanLimitReached employer={employer} used={limitState.used} />;
  }

  if (loadingJob) {
    return (
      <div className="job-card mt-8">
        <p className="text-slate-600">Loading the job…</p>
      </div>
    );
  }

  if (jobMissing) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-slate-600">Job not found</p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          This job does not exist, or it does not belong to your company.
        </p>
        <Link href="/employer/jobs" className="btn-primary mt-5">
          Back to My Jobs
        </Link>
      </div>
    );
  }

  return (
    <form className="job-card mt-8 space-y-4" onSubmit={handleSave}>
      {isEdit && currentStatus ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-navy-900">
            Current status:
          </span>
          <JobStatusPill status={currentStatus} />
        </div>
      ) : null}

      {currentStatus === "approved" ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
          This job is live. Saving any change takes it off the public
          site: “Save draft” moves it to Draft, and “Submit for review”
          sends it back to Pending Review until an admin approves it
          again.
        </p>
      ) : null}
      {currentStatus === "rejected" ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          An admin rejected this job. You can correct it below and submit
          it for review again.
        </p>
      ) : null}

      <div>
        <label htmlFor="jobTitle" className="text-sm font-semibold text-navy-900">
          Job title *
        </label>
        <input
          id="jobTitle"
          type="text"
          required
          placeholder="e.g. Accounts Assistant"
          className="input-field mt-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="jobCategory" className="text-sm font-semibold text-navy-900">
            Category *
          </label>
          <select
            id="jobCategory"
            required
            className="input-field mt-2"
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobDeadline" className="text-sm font-semibold text-navy-900">
            Application deadline
          </label>
          <input
            id="jobDeadline"
            type="date"
            className="input-field mt-2"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="jobCity" className="text-sm font-semibold text-navy-900">
            City *
          </label>
          <select
            id="jobCity"
            required
            className="input-field mt-2"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">Select a city</option>
            {optionsWithCurrent(cities, city).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobProvince" className="text-sm font-semibold text-navy-900">
            Province
          </label>
          <select
            id="jobProvince"
            className="input-field mt-2"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
          >
            <option value="">Select a province</option>
            {optionsWithCurrent(
              provinces.map((p) => p.name),
              province,
            ).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobType" className="text-sm font-semibold text-navy-900">
            Job type
          </label>
          <select
            id="jobType"
            className="input-field mt-2"
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
          >
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobArrangement" className="text-sm font-semibold text-navy-900">
            Arrangement
          </label>
          <select
            id="jobArrangement"
            className="input-field mt-2"
            value={arrangement}
            onChange={(e) => setArrangement(e.target.value)}
          >
            {ARRANGEMENTS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobExperience" className="text-sm font-semibold text-navy-900">
            Experience
          </label>
          <select
            id="jobExperience"
            className="input-field mt-2"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
          >
            <option value="">Not specified</option>
            {optionsWithCurrent(EXPERIENCE_LEVELS, experience).map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobEducation" className="text-sm font-semibold text-navy-900">
            Minimum education
          </label>
          <select
            id="jobEducation"
            className="input-field mt-2"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
          >
            <option value="">Not specified</option>
            {optionsWithCurrent(educationLevels, education).map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="salaryMin" className="text-sm font-semibold text-navy-900">
            Salary minimum (PKR / month)
          </label>
          <input
            id="salaryMin"
            type="number"
            min="0"
            step="1"
            placeholder="e.g. 50000"
            className="input-field mt-2"
            value={salaryMin}
            onChange={(e) => setSalaryMin(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="salaryMax" className="text-sm font-semibold text-navy-900">
            Salary maximum (PKR / month)
          </label>
          <input
            id="salaryMax"
            type="number"
            min="0"
            step="1"
            placeholder="e.g. 70000"
            className="input-field mt-2"
            value={salaryMax}
            onChange={(e) => setSalaryMax(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="jobDescription" className="text-sm font-semibold text-navy-900">
          Job description *
        </label>
        <textarea
          id="jobDescription"
          required
          rows={6}
          placeholder="Describe the role, the team and what success looks like."
          className="input-field mt-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-navy-900">
          Poster photo (ishtehar)
        </label>
        {posterPreview || posterUrl.trim() ? (
          <img
            src={posterPreview ?? posterUrl.trim()}
            alt="Job poster preview"
            className="mt-2 w-full max-w-md rounded-xl object-cover ring-1 ring-navy-200"
          />
        ) : null}
        <input
          type="file"
          accept="image/*"
          className="input-field mt-2"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            setPosterFile(file);
            setPosterPreview(file ? URL.createObjectURL(file) : null);
          }}
        />
        <p className="mt-1.5 text-sm text-slate-500">
          Choose the hiring poster photo from your phone — it shows at the
          top of the job, full size. It uploads when you save the job.
        </p>
      </div>

      <div>
        <label htmlFor="jobResponsibilities" className="text-sm font-semibold text-navy-900">
          Responsibilities
        </label>
        <textarea
          id="jobResponsibilities"
          rows={4}
          placeholder={"One responsibility per line"}
          className="input-field mt-2"
          value={responsibilities}
          onChange={(e) => setResponsibilities(e.target.value)}
        />
        <p className="mt-1.5 text-sm text-slate-500">
          One item per line — they are shown as a bullet list on the job
          page.
        </p>
      </div>

      <div>
        <label htmlFor="jobRequirements" className="text-sm font-semibold text-navy-900">
          Requirements
        </label>
        <textarea
          id="jobRequirements"
          rows={4}
          placeholder={"One requirement per line"}
          className="input-field mt-2"
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
        />
        <p className="mt-1.5 text-sm text-slate-500">
          One item per line — they are shown as a bullet list on the job
          page.
        </p>
      </div>

      <div>
        <label htmlFor="jobContactInfo" className="text-sm font-semibold text-navy-900">
          Contact for applicants
        </label>
        <textarea
          id="jobContactInfo"
          rows={2}
          placeholder={"e.g. Email your CV to hr@company.com or WhatsApp 0300-1234567"}
          className="input-field mt-2"
          value={contactInfo}
          onChange={(e) => setContactInfo(e.target.value)}
        />
        <p className="mt-1.5 text-sm text-slate-500">
          Shown on the job page so candidates can reach the employer
          directly. Leave empty if applying through this site is enough.
        </p>
      </div>

      <p className="rounded-lg bg-navy-50 px-3 py-2 text-sm text-navy-800 ring-1 ring-navy-100">
        Every submitted job is reviewed by an admin before it appears on
        the public site. Drafts are only visible to you.
      </p>

      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={saving}
          onClick={() => {
            chosenStatus.current = "draft";
          }}
          className="rounded-lg border border-navy-300 px-5 py-2.5 font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save draft"}
        </button>
        <button
          type="submit"
          disabled={saving}
          onClick={() => {
            chosenStatus.current = "pending_review";
          }}
          className="btn-accent flex-1"
        >
          {saving ? "Saving…" : "Submit for review"}
        </button>
      </div>
    </form>
  );
}

/**
 * Shared job posting form — Phase 5. Used by /employer/jobs/new (no
 * jobId) and /employer/jobs/[id]/edit. Jobs can only be posted under
 * a company profile; without one the employer is directed to create
 * it first.
 */
export default function JobForm({ jobId }: { jobId?: string }) {
  return (
    <EmployerGate>
      {({ employer }) =>
        employer ? (
          <JobFormInner employer={employer} jobId={jobId} />
        ) : (
          <CreateCompanyFirst />
        )
      }
    </EmployerGate>
  );
}
