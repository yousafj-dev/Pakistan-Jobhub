# Pakistan JobHub — Website (Phase 1 Skeleton)

> **The name "Pakistan JobHub" is PROVISIONAL.** The final brand name has
> not been decided yet. The name and tagline live in one place —
> `lib/site.ts` — and every page reads them from there, so a rename is a
> one-file change.

## What this is

A Next.js (App Router, TypeScript) skeleton for a Pakistan-only job
portal, built from `../PROJECT-PLAN.md`:

- **Job seekers** find verified vacancies, build a profile, upload a CV,
  apply, and track application status.
- **Employers** register a company, post jobs, and review applicants.
- **Admin** verifies employers and approves every job before it goes
  public.

Core workflow: Employer posts job → Admin approves → Candidate applies →
Employer reviews application.

This Phase 1 deliverable is a **skeleton only**: the homepage and public
page structure exist, search/filter forms are visual placeholders, and
every listing area shows an honest empty state. There is **no backend
wired up yet** — `@supabase/supabase-js` is in the dependencies ready for
Phase 3, but no Supabase project or env keys are configured.

**Hard rule:** no fake jobs, no invented salaries, no fake vacancy
counts, no fake companies — empty states only, and no "guaranteed job"
claims anywhere.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm start` (serve
the production build).

## Project structure

```
app/            Pages (App Router)
  page.tsx      Homepage: hero search → categories → latest jobs →
                featured (sponsored) → top companies → career
                resources → employer CTA
  jobs/         Find Jobs with filter sidebar (skeleton)
  companies/    Companies (placeholder)
  categories/   All 20 categories
  career-tips/  Career resources (placeholder)
  about/ contact/ help/ privacy/ terms/
  login/ register/   Visual form skeletons (auth arrives in Phase 3)
components/     Shared components (Placeholder)
lib/
  site.ts       Site name, tagline, description — EDIT HERE TO RENAME
  categories.ts The 20 job categories
  locations.ts  Provinces + example cities
```

Design direction: navy blue + white base, green accent, clean readable
job cards (see `tailwind.config.ts` and `app/globals.css`).

## Roadmap (from PROJECT-PLAN.md)

1. **Foundation** — brand confirm, GitHub repo, Next.js setup → homepage loads ✅ (this skeleton)
2. **Public pages** — home, listings, job detail, categories, companies, legal
3. **Accounts** — signup / login / email verification / password reset, roles separated (Supabase Auth)
4. **Candidate tools** — profile, education, skills, CV upload, saved jobs, applications + status tracking
5. **Employer tools** — company profile, job posting form, job management, applicants
6. **Admin tools** — approve employers / jobs, manage users, reports, categories
7. **Monetization** — employer plans, payments, featured listings, labelled ads
8. **QA & launch** — security, privacy, accessibility, backups, SEO, launch checks

MVP order: homepage + public job search → accounts → candidate tools →
employer tools (with admin approval) → admin moderation.
