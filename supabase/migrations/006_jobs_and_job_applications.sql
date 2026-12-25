-- Run after 005. Job openings and job applications for the Career page.

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  location text,
  job_type text not null default 'Full-time' check (job_type in ('Full-time','Part-time','Contract')),
  experience text,
  description text,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete restrict,
  full_name text not null,
  email text not null,
  phone text not null,
  city text,
  experience text,
  current_salary text,
  expected_salary text,
  message text,
  resume_public_id text not null,
  resume_filename text,
  status text not null default 'new' check (status in ('new','shortlisted','rejected')),
  admin_notes text,
  created_at timestamptz not null default now()
);
create index if not exists job_applications_email_idx on public.job_applications (lower(email));

alter table public.jobs enable row level security;
alter table public.job_applications enable row level security;

create policy "jobs read" on public.jobs for select to anon, authenticated
  using (is_active or public.is_admin());
create policy "jobs write" on public.jobs for all to authenticated
  using (public.has_perm('jobs')) with check (public.has_perm('jobs'));

-- Applications are inserted only by the server (service role). Admins can read and update them.
create policy "job applications read" on public.job_applications for select to authenticated
  using (public.has_perm('jobs'));
create policy "job applications update" on public.job_applications for update to authenticated
  using (public.has_perm('jobs')) with check (public.has_perm('jobs'));

-- New permission name for admins
alter table public.admin_permissions drop constraint if exists admin_permissions_permission_check;
alter table public.admin_permissions add constraint admin_permissions_permission_check check (permission in
  ('all','students','applications','courses','payments','certificates','eligibility','placements','content','activity','enquiries','jobs'));