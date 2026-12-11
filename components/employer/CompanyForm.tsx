"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { cities, provinces } from "@/lib/locations";
import {
  isSlugTaken,
  optionsWithCurrent,
  slugifyCompanyName,
  suggestFreeSlug,
  type EmployerRow,
} from "@/lib/employer";
import EmployerGate from "@/components/employer/EmployerGate";

function CompanyFormInner({
  employer,
  userId,
  reloadEmployer,
}: {
  employer: EmployerRow | null;
  userId: string;
  reloadEmployer: () => Promise<void>;
}) {
  const router = useRouter();
  const [companyName, setCompanyName] = useState(employer?.company_name ?? "");
  const [website, setWebsite] = useState(employer?.website ?? "");
  const [city, setCity] = useState(employer?.city ?? "");
  const [province, setProvince] = useState(employer?.province ?? "");
  const [industry, setIndustry] = useState(employer?.industry ?? "");
  const [about, setAbout] = useState(employer?.about ?? "");
  const [logoUrl, setLogoUrl] = useState(employer?.logo_url ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Set when a slug conflict is found: the next save uses this slug.
  const [slugOverride, setSlugOverride] = useState<string | null>(null);

  const previewSlug = slugOverride ?? slugifyCompanyName(companyName);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const name = companyName.trim();
    if (!name) {
      setError("Please enter your company name.");
      return;
    }
    setSaving(true);
    const supabase = getSupabase();

    // The public web address (slug) is generated from the company
    // name. An existing company keeps its address unless it is being
    // renamed, so public links never break silently.
    const nameChanged = !employer || employer.company_name !== name;
    let slug = employer && !nameChanged ? employer.slug : previewSlug;

    if (nameChanged || slugOverride) {
      if (await isSlugTaken(slug, employer?.id)) {
        const suggestion = await suggestFreeSlug(slugifyCompanyName(name));
        setSlugOverride(suggestion);
        setError(
          `The web address "${slug}" is already used by another company. ` +
            `Suggested available address: "${suggestion}" — press Save again to use it, ` +
            `or change the company name (for example, add your city).`,
        );
        setSaving(false);
        return;
      }
    }

    const fields = {
      company_name: name,
      slug,
      website: website.trim() || null,
      city: city || null,
      province: province || null,
      industry: industry.trim() || null,
      about: about.trim() || null,
      logo_url: logoUrl.trim() || null,
    };

    // employers has no unique constraint on owner_id, so this is a
    // check-then-write: update the existing row, insert only when the
    // gate showed there is none — one company per owner.
    const { error: writeError } = employer
      ? await supabase.from("employers").update(fields).eq("id", employer.id)
      : await supabase
          .from("employers")
          .insert({ ...fields, owner_id: userId });

    if (writeError) {
      if (writeError.code === "23505") {
        const suggestion = await suggestFreeSlug(slugifyCompanyName(name));
        setSlugOverride(suggestion);
        setError(
          `That web address was just taken by another company. ` +
            `Suggested available address: "${suggestion}" — press Save again to use it.`,
        );
      } else {
        setError(`Could not save your company profile: ${writeError.message}`);
      }
      setSaving(false);
      return;
    }

    setSlugOverride(null);
    setNotice(
      employer
        ? "Your company profile has been saved."
        : "Your company profile has been created. It will appear in the public Companies directory once an admin verifies it.",
    );
    setSaving(false);
    await reloadEmployer();
    router.refresh();
  }

  return (
    <form className="job-card mt-8 space-y-4" onSubmit={handleSave}>
      <div>
        <label htmlFor="companyName" className="text-sm font-semibold text-navy-900">
          Company name *
        </label>
        <input
          id="companyName"
          type="text"
          required
          autoComplete="organization"
          placeholder="e.g. TechNova Solutions"
          className="input-field mt-2"
          value={companyName}
          onChange={(e) => {
            setCompanyName(e.target.value);
            setSlugOverride(null);
          }}
        />
        <p className="mt-1.5 text-sm text-slate-500">
          Public web address: /companies/{previewSlug || "your-company"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="website" className="text-sm font-semibold text-navy-900">
            Website
          </label>
          <input
            id="website"
            type="text"
            inputMode="url"
            placeholder="e.g. https://example.com"
            className="input-field mt-2"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="industry" className="text-sm font-semibold text-navy-900">
            Industry
          </label>
          <input
            id="industry"
            type="text"
            placeholder="e.g. Banking & Finance"
            className="input-field mt-2"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="companyCity" className="text-sm font-semibold text-navy-900">
            City
          </label>
          <select
            id="companyCity"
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
          <label htmlFor="companyProvince" className="text-sm font-semibold text-navy-900">
            Province
          </label>
          <select
            id="companyProvince"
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
      </div>

      <div>
        <label htmlFor="about" className="text-sm font-semibold text-navy-900">
          About the company
        </label>
        <textarea
          id="about"
          rows={5}
          placeholder="What does your company do? How big is the team? Anything a job seeker should know."
          className="input-field mt-2"
          value={about}
          onChange={(e) => setAbout(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="logoUrl" className="text-sm font-semibold text-navy-900">
          Company logo (image link)
        </label>
        <input
          id="logoUrl"
          type="text"
          inputMode="url"
          placeholder="e.g. https://example.com/logo.png"
          className="input-field mt-2"
          value={logoUrl}
          onChange={(e) => setLogoUrl(e.target.value)}
        />
        <p className="mt-1.5 text-sm text-slate-500">
          Your logo appears at the top of every job you post. Leave empty to
          show your company initial instead.
        </p>
      </div>

      {employer && !employer.is_verified ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
          Verification pending — the admin reviews every company before
          it appears in the public Companies directory.
        </p>
      ) : null}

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
        {saving
          ? "Saving…"
          : employer
            ? "Save company profile"
            : "Create company profile"}
      </button>

      {/* Post a job straight from this page. If the company is not created
          yet, the job page sends the employer back here to create it first. */}
      <Link
        href="/employer/jobs/new"
        className="btn-accent mt-3 block w-full text-center"
      >
        Post a Job
      </Link>
    </form>
  );
}

/** Company profile create/edit form — Phase 5. */
export default function CompanyForm() {
  return (
    <EmployerGate>
      {({ user, employer, reloadEmployer }) => (
        <CompanyFormInner
          key={employer?.id ?? "new"}
          employer={employer}
          userId={user.id}
          reloadEmployer={reloadEmployer}
        />
      )}
    </EmployerGate>
  );
}
