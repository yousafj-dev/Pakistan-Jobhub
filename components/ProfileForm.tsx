"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { ensureProfile } from "@/lib/profile";
import { cities, provinces } from "@/lib/locations";
import { educationLevels } from "@/lib/jobs";
import CvUpload from "@/components/CvUpload";

interface ProfileRow {
  full_name: string | null;
  phone: string | null;
  city: string | null;
  province: string | null;
  role: string;
}

interface CandidateRow {
  headline: string | null;
  skills: string[] | null;
  experience_years: number | null;
  education_level: string | null;
  cv_url: string | null;
}

/** Options for a select, keeping a stored value that is not in the
 *  standard list selectable instead of silently dropping it. */
function optionsWithCurrent(list: readonly string[], current: string) {
  return current && !list.includes(current) ? [current, ...list] : list;
}

/**
 * My Profile form — Phase 4.
 *
 * Candidates edit their public.profiles contact fields plus their
 * candidate_profiles details (headline, skills, experience, education)
 * and manage their CV. Saves are plain upserts against the user's own
 * rows — Row Level Security (auth.uid() = id / user_id) is what
 * actually enforces ownership. Employer accounts see the shared
 * contact fields only, with a pointer to the Employer Dashboard
 * (Phase 5) where their company tools live.
 */
export default function ProfileForm() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>("candidate");
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [headline, setHeadline] = useState("");
  const [skills, setSkills] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [cvPath, setCvPath] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const sessionUser = sessionData.session?.user ?? null;
      if (!sessionUser) {
        router.replace("/login");
        return;
      }
      await ensureProfile(sessionUser);
      if (!active) return;
      setUser(sessionUser);

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone, city, province, role")
        .eq("id", sessionUser.id)
        .maybeSingle();
      if (!active) return;
      const row = profile as ProfileRow | null;
      if (row) {
        setRole(row.role);
        setFullName(row.full_name ?? "");
        setPhone(row.phone ?? "");
        setCity(row.city ?? "");
        setProvince(row.province ?? "");
      }

      if ((row?.role ?? "candidate") === "candidate") {
        const { data: candidate } = await supabase
          .from("candidate_profiles")
          .select("headline, skills, experience_years, education_level, cv_url")
          .eq("user_id", sessionUser.id)
          .maybeSingle();
        if (!active) return;
        const crow = candidate as CandidateRow | null;
        if (crow) {
          setHeadline(crow.headline ?? "");
          setSkills((crow.skills ?? []).join(", "));
          setExperienceYears(
            crow.experience_years != null ? String(crow.experience_years) : "",
          );
          setEducationLevel(crow.education_level ?? "");
          setCvPath(crow.cv_url);
        }
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setError(null);
    setNotice(null);
    setSaving(true);

    const supabase = getSupabase();
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
        city: city || null,
        province: province || null,
      })
      .eq("id", user.id);

    if (profileError) {
      setError(`Could not save your details: ${profileError.message}`);
      setSaving(false);
      return;
    }

    if (role === "candidate") {
      const parsedSkills = skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const years = experienceYears.trim()
        ? Number(experienceYears)
        : null;
      if (years != null && (Number.isNaN(years) || years < 0)) {
        setError("Experience years must be a number (for example 2 or 2.5).");
        setSaving(false);
        return;
      }
      const { error: candidateError } = await supabase
        .from("candidate_profiles")
        .upsert(
          {
            user_id: user.id,
            headline: headline.trim() || null,
            skills: parsedSkills,
            experience_years: years,
            education_level: educationLevel || null,
          },
          { onConflict: "user_id" },
        );
      if (candidateError) {
        setError(`Could not save your details: ${candidateError.message}`);
        setSaving(false);
        return;
      }
    }

    setNotice("Your profile has been saved.");
    setSaving(false);
    router.refresh();
  }

  if (loading) {
    return (
      <div className="job-card mt-8">
        <p className="text-slate-600">Loading your profile…</p>
      </div>
    );
  }

  const isCandidate = role === "candidate";

  return (
    <div className="mt-8 space-y-6">
      <form className="job-card space-y-4" onSubmit={handleSave}>
        <div>
          <label htmlFor="fullName" className="text-sm font-semibold text-navy-900">
            Full name
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            className="input-field mt-2"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="phone" className="text-sm font-semibold text-navy-900">
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              className="input-field mt-2"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="city" className="text-sm font-semibold text-navy-900">
              City
            </label>
            <select
              id="city"
              className="input-field mt-2"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="">Select your city</option>
              {optionsWithCurrent(cities, city).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="province" className="text-sm font-semibold text-navy-900">
              Province
            </label>
            <select
              id="province"
              className="input-field mt-2"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
            >
              <option value="">Select your province</option>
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
        </div>

        {isCandidate ? (
          <>
            <div>
              <label htmlFor="headline" className="text-sm font-semibold text-navy-900">
                Headline
              </label>
              <input
                id="headline"
                type="text"
                placeholder="e.g. Accounts assistant with 2 years of experience"
                className="input-field mt-2"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="skills" className="text-sm font-semibold text-navy-900">
                Skills
              </label>
              <input
                id="skills"
                type="text"
                placeholder="e.g. MS Excel, Data entry, Urdu typing"
                className="input-field mt-2"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
              <p className="mt-1.5 text-sm text-slate-500">
                Separate each skill with a comma.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="experienceYears"
                  className="text-sm font-semibold text-navy-900"
                >
                  Experience (years)
                </label>
                <input
                  id="experienceYears"
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="e.g. 2"
                  className="input-field mt-2"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="educationLevel"
                  className="text-sm font-semibold text-navy-900"
                >
                  Education level
                </label>
                <select
                  id="educationLevel"
                  className="input-field mt-2"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                >
                  <option value="">Select your education</option>
                  {optionsWithCurrent(educationLevels, educationLevel).map(
                    (level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
          </>
        ) : (
          <p className="rounded-lg bg-navy-50 px-3 py-2 text-sm text-navy-800 ring-1 ring-navy-100">
            This is an employer account. Your company profile, job
            posting and applicant tools live in the{" "}
            <Link
              href="/employer"
              className="font-semibold text-navy-900 underline"
            >
              Employer Dashboard
            </Link>
            .
          </p>
        )}

        {error ? (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-emerald-200">
            {notice}
          </p>
        ) : null}
        <button type="submit" className="btn-primary w-full" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </button>
      </form>

      {isCandidate && user ? (
        <section className="job-card">
          <h2 className="text-lg font-bold text-navy-950">Your CV</h2>
          <div className="mt-3">
            <CvUpload userId={user.id} initialCvPath={cvPath} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
