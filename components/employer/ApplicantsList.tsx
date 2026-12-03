"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { applicationStatusMeta } from "@/lib/applicationStatus";
import type { EmployerRow } from "@/lib/employer";
import EmployerGate from "@/components/employer/EmployerGate";
import ApplicationStatusPill from "@/components/ApplicationStatusPill";

const STATUS_OPTIONS = [
  "submitted",
  "under_review",
  "shortlisted",
  "interview",
  "selected",
  "rejected",
  "closed",
];

interface Applicant {
  id: string;
  candidate_id: string;
  cover_note: string | null;
  status: string;
  employer_note: string | null;
  created_at: string;
  candidateName: string;
  headline: string | null;
  skills: string[];
  educationLevel: string | null;
  experienceYears: number | null;
  cvPath: string | null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ApplicantsInner({
  employer,
  jobId,
}: {
  employer: EmployerRow | null;
  jobId: string;
}) {
  const [jobTitle, setJobTitle] = useState<string | null>(null);
  const [jobMissing, setJobMissing] = useState(false);
  const [applicants, setApplicants] = useState<Applicant[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<Record<string, string>>({});
  const [openingCvId, setOpeningCvId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!employer) return;
    (async () => {
      const supabase = getSupabase();

      const { data: job } = await supabase
        .from("jobs")
        .select("id, title")
        .eq("id", jobId)
        .eq("employer_id", employer.id)
        .maybeSingle();
      if (!active) return;
      if (!job) {
        setJobMissing(true);
        setApplicants([]);
        return;
      }
      setJobTitle((job as { title: string }).title);

      const { data: appRows, error } = await supabase
        .from("applications")
        .select("id, candidate_id, cover_note, status, employer_note, created_at")
        .eq("job_id", jobId)
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) {
        setLoadError("Could not load the applicants. Please try again.");
        setApplicants([]);
        return;
      }
      const apps = (appRows ?? []) as Omit<
        Applicant,
        | "candidateName"
        | "headline"
        | "skills"
        | "educationLevel"
        | "experienceYears"
        | "cvPath"
      >[];
      const candidateIds = [...new Set(apps.map((a) => a.candidate_id))];

      // Candidate names come from profiles (readable by signed-in
      // users). Headline / skills / education / CV live in
      // candidate_profiles and the resumes bucket; those reads depend
      // on the Phase 5 employer-read policies, so any failure simply
      // leaves those fields out — the list still works.
      const names = new Map<string, string>();
      const details = new Map<
        string,
        {
          headline: string | null;
          skills: string[];
          educationLevel: string | null;
          experienceYears: number | null;
          cvPath: string | null;
        }
      >();
      if (candidateIds.length) {
        const { data: profileRows } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", candidateIds);
        if (!active) return;
        for (const p of (profileRows ?? []) as {
          id: string;
          full_name: string | null;
        }[]) {
          if (p.full_name) names.set(p.id, p.full_name);
        }

        const { data: candidateRows, error: candidateError } = await supabase
          .from("candidate_profiles")
          .select("user_id, headline, skills, education_level, experience_years, cv_url")
          .in("user_id", candidateIds);
        if (!active) return;
        if (!candidateError) {
          for (const c of (candidateRows ?? []) as {
            user_id: string;
            headline: string | null;
            skills: string[] | null;
            education_level: string | null;
            experience_years: number | null;
            cv_url: string | null;
          }[]) {
            details.set(c.user_id, {
              headline: c.headline,
              skills: c.skills ?? [],
              educationLevel: c.education_level,
              experienceYears: c.experience_years,
              cvPath: c.cv_url,
            });
          }
        }
      }

      const merged = apps.map((a) => {
        const d = details.get(a.candidate_id);
        return {
          ...a,
          candidateName: names.get(a.candidate_id) ?? "Job seeker",
          headline: d?.headline ?? null,
          skills: d?.skills ?? [],
          educationLevel: d?.educationLevel ?? null,
          experienceYears: d?.experienceYears ?? null,
          cvPath: d?.cvPath ?? null,
        };
      });
      setApplicants(merged);
      setNotes(
        Object.fromEntries(merged.map((a) => [a.id, a.employer_note ?? ""])),
      );
    })();
    return () => {
      active = false;
    };
  }, [employer, jobId]);

  function setErrorFor(id: string, message: string | null) {
    setRowError((prev) => {
      const next = { ...prev };
      if (message) next[id] = message;
      else delete next[id];
      return next;
    });
  }

  async function changeStatus(applicant: Applicant, status: string) {
    setErrorFor(applicant.id, null);
    const { error } = await getSupabase()
      .from("applications")
      .update({ status })
      .eq("id", applicant.id);
    if (error) {
      setErrorFor(applicant.id, `Could not update the status: ${error.message}`);
      return;
    }
    setApplicants((prev) =>
      (prev ?? []).map((a) =>
        a.id === applicant.id ? { ...a, status } : a,
      ),
    );
  }

  async function saveNote(applicant: Applicant) {
    setErrorFor(applicant.id, null);
    setSavedNoteId(null);
    setSavingNoteId(applicant.id);
    const note = (notes[applicant.id] ?? "").trim();
    const { error } = await getSupabase()
      .from("applications")
      .update({ employer_note: note || null })
      .eq("id", applicant.id);
    setSavingNoteId(null);
    if (error) {
      setErrorFor(applicant.id, `Could not save the note: ${error.message}`);
      return;
    }
    setApplicants((prev) =>
      (prev ?? []).map((a) =>
        a.id === applicant.id ? { ...a, employer_note: note || null } : a,
      ),
    );
    setSavedNoteId(applicant.id);
  }

  async function viewCv(applicant: Applicant) {
    if (!applicant.cvPath) return;
    setErrorFor(applicant.id, null);
    setOpeningCvId(applicant.id);
    const { data, error } = await getSupabase()
      .storage.from("resumes")
      .createSignedUrl(applicant.cvPath, 60);
    setOpeningCvId(null);
    if (error || !data?.signedUrl) {
      setErrorFor(
        applicant.id,
        "Could not open this CV right now. Please try again later.",
      );
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  if (!employer) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-slate-600">
          Create your company profile first
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm">
          Applicants belong to jobs posted under your company profile.
        </p>
        <Link href="/employer/company" className="btn-accent mt-5">
          Create Company Profile
        </Link>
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

  if (applicants === null) {
    return (
      <div className="empty-state mt-8">
        <p>Loading applicants…</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="empty-state mt-8">
        <p className="font-medium text-rose-600">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      {jobTitle ? (
        <p className="text-slate-600">
          For <span className="font-semibold text-navy-900">{jobTitle}</span>{" "}
          — {applicants.length}{" "}
          {applicants.length === 1 ? "application" : "applications"} so far.
        </p>
      ) : null}

      {applicants.length === 0 ? (
        <div className="empty-state mt-6">
          <p className="font-medium text-slate-600">
            No applications yet for this job.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm">
            When a job seeker applies, their application, cover note and
            status controls will appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {applicants.map((applicant) => (
            <li
              key={applicant.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy-100"
            >
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold text-navy-950">
                    {applicant.candidateName}
                  </h2>
                  {applicant.headline ? (
                    <p className="mt-0.5 text-sm text-slate-600">
                      {applicant.headline}
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm text-slate-500">
                    Applied on {formatDate(applicant.created_at)}
                    {applicant.educationLevel
                      ? ` • ${applicant.educationLevel}`
                      : ""}
                    {applicant.experienceYears != null
                      ? ` • ${applicant.experienceYears} yrs experience`
                      : ""}
                  </p>
                  {applicant.skills.length ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {applicant.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-navy-50 px-2 py-0.5 text-xs font-medium text-navy-700 ring-1 ring-navy-100"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <ApplicationStatusPill status={applicant.status} />
              </div>

              {applicant.cover_note ? (
                <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200">
                  <span className="font-semibold text-navy-900">
                    Cover note:{" "}
                  </span>
                  {applicant.cover_note}
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap items-end gap-3">
                <div>
                  <label
                    htmlFor={`status-${applicant.id}`}
                    className="text-sm font-semibold text-navy-900"
                  >
                    Status
                  </label>
                  <select
                    id={`status-${applicant.id}`}
                    className="input-field mt-1.5 w-auto"
                    value={applicant.status}
                    onChange={(e) => changeStatus(applicant, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {applicationStatusMeta(s).label}
                      </option>
                    ))}
                  </select>
                </div>
                {applicant.cvPath ? (
                  <button
                    type="button"
                    className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white disabled:opacity-60"
                    disabled={openingCvId === applicant.id}
                    onClick={() => viewCv(applicant)}
                  >
                    {openingCvId === applicant.id ? "Opening…" : "View CV"}
                  </button>
                ) : null}
              </div>

              <div className="mt-4">
                <label
                  htmlFor={`note-${applicant.id}`}
                  className="text-sm font-semibold text-navy-900"
                >
                  Private note (only your company sees this)
                </label>
                <div className="mt-1.5 flex flex-wrap items-start gap-2.5">
                  <textarea
                    id={`note-${applicant.id}`}
                    rows={2}
                    className="input-field min-w-0 flex-1"
                    placeholder="e.g. Called on Tuesday — interview next week"
                    value={notes[applicant.id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [applicant.id]: e.target.value,
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white disabled:opacity-60"
                    disabled={savingNoteId === applicant.id}
                    onClick={() => saveNote(applicant)}
                  >
                    {savingNoteId === applicant.id ? "Saving…" : "Save note"}
                  </button>
                </div>
                {savedNoteId === applicant.id ? (
                  <p className="mt-1.5 text-sm text-emerald-700">Note saved.</p>
                ) : null}
              </div>

              {rowError[applicant.id] ? (
                <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
                  {rowError[applicant.id]}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Applicants for one of the employer's jobs — Phase 5. */
export default function ApplicantsList({ jobId }: { jobId: string }) {
  return (
    <EmployerGate>
      {({ employer }) => <ApplicantsInner employer={employer} jobId={jobId} />}
    </EmployerGate>
  );
}
