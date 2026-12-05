-- ============================================================
-- Pakistan JobHub — Supabase schema (Phase 3 starter)
-- Run this ONCE in the Supabase SQL Editor of the project's OWN
-- new Supabase project (never the shared Firebase project).
-- Creates tables + row-level security. Inserts NO fake data —
-- no seed jobs, companies or users. Categories are seeded from
-- the app's own category list (names only, no counts).
-- ============================================================

-- ---------- helpers ----------
create extension if not exists "pgcrypto";

-- ---------- profiles (one row per auth user) ----------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  role          text not null default 'candidate'
                check (role in ('candidate', 'employer', 'admin')),
  full_name     text,
  phone         text,
  city          text,
  province      text,
  is_admin      boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Is the current user an admin? (profiles.is_admin, set only by an admin)
-- NOTE: defined AFTER the profiles table — a SQL-language function body is
-- validated at creation time and fails if the table does not exist yet.
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

-- ---------- categories (seeded, admin-editable later) ----------
create table if not exists public.categories (
  id          bigint generated always as identity primary key,
  slug        text not null unique,
  name        text not null,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

insert into public.categories (slug, name, sort_order) values
  ('government-public-sector', 'Government & Public Sector', 1),
  ('private-sector',           'Private Sector', 2),
  ('it-software',              'IT & Software', 3),
  ('engineering',              'Engineering', 4),
  ('teaching-education',       'Teaching & Education', 5),
  ('medical-healthcare',       'Medical & Healthcare', 6),
  ('banking-finance',          'Banking & Finance', 7),
  ('accounts',                 'Accounts', 8),
  ('sales-marketing',          'Sales & Marketing', 9),
  ('customer-support',         'Customer Support', 10),
  ('administration-hr',        'Administration & HR', 11),
  ('construction',             'Construction', 12),
  ('manufacturing',            'Manufacturing', 13),
  ('hospitality',              'Hospitality', 14),
  ('transport-logistics',      'Transport & Logistics', 15),
  ('media-design',             'Media & Design', 16),
  ('retail',                   'Retail', 17),
  ('internships',              'Internships', 18),
  ('entry-level',              'Entry-Level / Fresh Graduates', 19),
  ('work-from-home',           'Work From Home', 20)
on conflict (slug) do nothing;

-- ---------- employers (one per employer account; verified by admin) ----------
create table if not exists public.employers (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null references auth.users (id) on delete cascade,
  company_name    text not null,
  slug            text not null unique,
  website         text,
  city            text,
  province        text,
  industry        text,
  about           text,
  logo_url        text,
  is_verified     boolean not null default false,
  plan            text not null default 'free'
                  check (plan in ('free', 'basic', 'featured', 'premium')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------- jobs (visible only after admin approval) ----------
create table if not exists public.jobs (
  id              uuid primary key default gen_random_uuid(),
  employer_id     uuid not null references public.employers (id) on delete cascade,
  category_slug   text not null references public.categories (slug),
  title           text not null,
  description     text not null,
  responsibilities text,
  requirements    text,
  city            text not null,
  province        text,
  job_type        text not null default 'Full-time'
                  check (job_type in ('Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance')),
  arrangement     text not null default 'On-site'
                  check (arrangement in ('On-site', 'Remote', 'Hybrid')),
  experience      text,
  education       text,
  salary_min      int,
  salary_max      int,
  is_featured     boolean not null default false,
  status          text not null default 'pending_review'
                  check (status in ('draft', 'pending_review', 'approved', 'rejected', 'paused', 'closed', 'expired')),
  deadline        date,
  views           int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists jobs_status_created_idx
  on public.jobs (status, created_at desc);
create index if not exists jobs_category_idx
  on public.jobs (category_slug);

-- ---------- candidate profiles (extra fields beyond profiles) ----------
create table if not exists public.candidate_profiles (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  headline        text,
  skills          text[] not null default '{}',
  experience_years numeric,
  education_level text,
  cv_url          text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------- applications ----------
create table if not exists public.applications (
  id              uuid primary key default gen_random_uuid(),
  job_id          uuid not null references public.jobs (id) on delete cascade,
  candidate_id    uuid not null references auth.users (id) on delete cascade,
  cover_note      text,
  status          text not null default 'submitted'
                  check (status in ('submitted', 'under_review', 'shortlisted', 'interview', 'selected', 'rejected', 'closed')),
  employer_note   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (job_id, candidate_id)
);

create index if not exists applications_job_idx
  on public.applications (job_id, created_at desc);
create index if not exists applications_candidate_idx
  on public.applications (candidate_id, created_at desc);

-- ---------- saved jobs ----------
create table if not exists public.saved_jobs (
  user_id   uuid not null references auth.users (id) on delete cascade,
  job_id    uuid not null references public.jobs (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

-- ---------- reports (job scams / bad listings) ----------
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid references public.jobs (id) on delete set null,
  reporter_id uuid references auth.users (id) on delete set null,
  reason      text not null,
  details     text,
  status      text not null default 'open'
              check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at  timestamptz not null default now()
);

-- ---------- notifications ----------
create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  body        text,
  link        text,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------- admin audit log ----------
create table if not exists public.admin_audit_logs (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid references auth.users (id) on delete set null,
  action      text not null,
  target_type text,
  target_id   text,
  details     jsonb,
  created_at  timestamptz not null default now()
);

-- ---------- CV storage ----------
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles           enable row level security;
alter table public.categories         enable row level security;
alter table public.employers          enable row level security;
alter table public.jobs               enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.applications       enable row level security;
alter table public.saved_jobs         enable row level security;
alter table public.reports            enable row level security;
alter table public.notifications      enable row level security;
alter table public.admin_audit_logs   enable row level security;

-- profiles: anyone can read public fields; a user manages only their own row
create policy "profiles readable" on public.profiles
  for select using (true);
create policy "profiles own insert" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles own update" on public.profiles
  for update using (auth.uid() = id);

-- categories: readable by everyone; only admins change them
create policy "categories readable" on public.categories
  for select using (true);
create policy "categories admin write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- employers: public read of verified companies only; owners manage their own
create policy "employers verified readable" on public.employers
  for select using (is_verified = true or owner_id = auth.uid() or public.is_admin());
create policy "employers owner insert" on public.employers
  for insert with check (auth.uid() = owner_id);
create policy "employers owner update" on public.employers
  for update using (auth.uid() = owner_id or public.is_admin());

-- jobs: public sees APPROVED jobs only; employers manage their own; admins all
create policy "jobs approved readable" on public.jobs
  for select using (
    status = 'approved'
    or exists (select 1 from public.employers e
               where e.id = jobs.employer_id and e.owner_id = auth.uid())
    or public.is_admin()
  );
create policy "jobs employer insert" on public.jobs
  for insert with check (
    exists (select 1 from public.employers e
            where e.id = jobs.employer_id and e.owner_id = auth.uid())
  );
create policy "jobs employer update" on public.jobs
  for update using (
    exists (select 1 from public.employers e
            where e.id = jobs.employer_id and e.owner_id = auth.uid())
    or public.is_admin()
  );

-- candidate profiles: the candidate manages their own; employers see applicants only via applications (handled in app code)
create policy "candidate_profiles own" on public.candidate_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- applications: candidate creates/reads own; job's employer reads them; admins all
create policy "applications candidate insert" on public.applications
  for insert with check (auth.uid() = candidate_id);
create policy "applications readable" on public.applications
  for select using (
    auth.uid() = candidate_id
    or exists (select 1 from public.jobs j
               join public.employers e on e.id = j.employer_id
               where j.id = applications.job_id and e.owner_id = auth.uid())
    or public.is_admin()
  );
create policy "applications employer update" on public.applications
  for update using (
    exists (select 1 from public.jobs j
            join public.employers e on e.id = j.employer_id
            where j.id = applications.job_id and e.owner_id = auth.uid())
    or public.is_admin()
  );

-- saved jobs: own rows only
create policy "saved_jobs own" on public.saved_jobs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- reports: anyone logged in can file; admins read all
create policy "reports insert" on public.reports
  for insert with check (auth.uid() = reporter_id or reporter_id is null);
create policy "reports admin read" on public.reports
  for select using (public.is_admin() or auth.uid() = reporter_id);

-- notifications: own rows only
create policy "notifications own" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- audit log: admins only
create policy "audit admin only" on public.admin_audit_logs
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- API grants (Part 4 — added 3 Dec after a live check showed
-- "permission denied for table categories": tables created via the
-- SQL editor are NOT auto-exposed to the Data API in new projects.
-- RLS policies above still control WHICH rows each role can touch;
-- profiles is deliberately NOT granted to anon (phone numbers).
-- ============================================================
grant select on public.categories to anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant select on public.employers to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.candidate_profiles to authenticated;
grant select, insert, update, delete on public.applications to authenticated;
grant select, insert, update, delete on public.saved_jobs to authenticated;
grant select, insert, update, delete on public.reports to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, update, delete on public.admin_audit_logs to authenticated;
grant insert, update, delete on public.categories to authenticated;
grant insert, update, delete on public.employers to authenticated;
grant insert, update, delete on public.jobs to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant select on tables to anon;

-- resumes bucket: owner uploads/reads their own CV (path = user id / file)
create policy "resumes owner upload" on storage.objects
  for insert with check (
    bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]
  );
create policy "resumes owner read" on storage.objects
  for select using (
    bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]
  );
create policy "resumes owner delete" on storage.objects
  for delete using (
    bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================
-- Phase 5 additions (Employer tools) — also shipped separately as
-- docs/supabase-phase5-policies.sql for projects that already ran
-- the schema above. Employers may read the candidate profile and CV
-- of candidates who applied to THEIR jobs (and nobody else's), and
-- the public job page counts views through a security-definer
-- function that only increments APPROVED jobs.
-- ============================================================

-- Employers can read the candidate profile of their applicants.
create policy "candidate_profiles employer read" on public.candidate_profiles
  for select using (
    exists (
      select 1 from public.applications a
      join public.jobs j on j.id = a.job_id
      join public.employers e on e.id = j.employer_id
      where a.candidate_id = candidate_profiles.user_id
        and e.owner_id = auth.uid()
    )
  );

-- Employers can read the CV file of their applicants.
create policy "resumes employer read" on storage.objects
  for select using (
    bucket_id = 'resumes'
    and exists (
      select 1 from public.applications a
      join public.jobs j on j.id = a.job_id
      join public.employers e on e.id = j.employer_id
      where e.owner_id = auth.uid()
        and a.candidate_id::text = (storage.foldername(name))[1]
    )
  );

-- Public job-view counter (approved jobs only). Postgres grants
-- EXECUTE on new functions to PUBLIC by default, so the anon role
-- can call it via RPC while RLS still blocks direct updates.
create or replace function public.increment_job_view(jid uuid)
returns void
language sql
security definer
as $$
  update public.jobs set views = views + 1 where id = jid and status = 'approved';
$$;

-- ============================================================
-- Phase 6 additions (Admin panel) — also in
-- docs/supabase-phase6-policies.sql. Reports had select + insert
-- policies only; the admin panel's status changer needs UPDATE,
-- gated on public.is_admin() like every other admin write.
-- ============================================================
create policy "reports admin update" on public.reports
  for update using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Phase 7 additions (Monetization — manual payment flow) — also
-- in docs/supabase-phase7.sql. No payment gateway: the employer
-- sends the plan price by JazzCash/Easypaisa, submits the
-- transaction reference on /employer/upgrade, and an admin
-- verifies it in /admin/payments before the plan activates.
-- Adds employers.plan_expires_at and the public.payments table
-- (employers insert + read their own requests; admins read all
-- and update status).
-- ============================================================

alter table public.employers
  add column if not exists plan_expires_at timestamptz;

create table if not exists public.payments (
  id              uuid primary key default gen_random_uuid(),
  employer_id     uuid not null references public.employers (id) on delete cascade,
  plan            text not null check (plan in ('basic', 'featured', 'premium')),
  amount          integer not null,
  method          text not null,
  transaction_ref text not null,
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected')),
  created_at      timestamptz not null default now(),
  reviewed_at     timestamptz
);

create index if not exists payments_employer_idx
  on public.payments (employer_id, created_at desc);
create index if not exists payments_status_idx
  on public.payments (status, created_at desc);

alter table public.payments enable row level security;

create policy "payments employer insert" on public.payments
  for insert with check (
    exists (select 1 from public.employers e
            where e.id = payments.employer_id and e.owner_id = auth.uid())
  );
create policy "payments employer read" on public.payments
  for select using (
    exists (select 1 from public.employers e
            where e.id = payments.employer_id and e.owner_id = auth.uid())
    or public.is_admin()
  );
create policy "payments admin update" on public.payments
  for update using (public.is_admin()) with check (public.is_admin());

grant select, insert on public.payments to authenticated;
grant update on public.payments to authenticated;

-- ============================================================
-- Phase 8 additions (Contact form inbox) — also in
-- docs/supabase-phase8-contact.sql. The public contact form
-- inserts into public.contact_messages WITHOUT a login; RLS
-- keeps the inbox admin-only for reads and updates. Admins
-- manage messages in /admin/messages.
-- ============================================================

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  subject    text not null default 'General',
  message    text not null,
  status     text not null default 'new'
             check (status in ('new', 'read', 'replied')),
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);
create index if not exists contact_messages_status_idx
  on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;

create policy "contact insert anyone" on public.contact_messages
  for insert to anon, authenticated with check (true);
create policy "contact admin read" on public.contact_messages
  for select using (public.is_admin());
create policy "contact admin update" on public.contact_messages
  for update using (public.is_admin()) with check (public.is_admin());

grant insert on public.contact_messages to anon, authenticated;
grant select, update on public.contact_messages to authenticated;
