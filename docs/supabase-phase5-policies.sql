-- ============================================================
-- Pakistan JobHub — Phase 5 additions (Employer tools)
-- Run this ONCE in the Supabase SQL Editor of the project's OWN
-- Supabase project, AFTER the main schema (supabase-schema.sql).
-- The same statements are also appended at the end of that file.
--
-- What this adds:
--  1. Employers may read the candidate_profiles of candidates who
--     applied to THEIR jobs (headline, skills, education, CV path) —
--     nobody else's.
--  2. Employers may read CV files in the private `resumes` bucket
--     for candidates who applied to their jobs (signed URLs in the
--     app still mediate every actual download).
--  3. increment_job_view(): the one safe way for the public job page
--     to count a view — a security-definer function that only ever
--     increments the counter of an APPROVED job. Postgres grants
--     EXECUTE on new functions to PUBLIC by default, so the anon
--     role can call it via RPC while RLS still blocks direct updates.
-- ============================================================

-- (a) Employers can read the candidate profile of their applicants.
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

-- (b) Employers can read the CV file of their applicants.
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

-- (c) Public job-view counter (approved jobs only).
create or replace function public.increment_job_view(jid uuid)
returns void
language sql
security definer
as $$
  update public.jobs set views = views + 1 where id = jid and status = 'approved';
$$;
