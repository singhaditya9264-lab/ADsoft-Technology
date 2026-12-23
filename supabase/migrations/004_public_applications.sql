-- Run after 001. Applications become public submissions (no student accounts).
alter table public.applications alter column student_id drop not null;
alter table public.applications add column if not exists full_name text;
alter table public.applications add column if not exists father_name text;
alter table public.applications add column if not exists email text;
alter table public.applications add column if not exists phone text;
alter table public.applications add column if not exists resume_public_id text;
alter table public.applications add column if not exists resume_filename text;
create index if not exists applications_email_idx on public.applications (lower(email));

-- Applications are now inserted only by the server (service role), never directly from a browser.
drop policy if exists "applications insert" on public.applications;