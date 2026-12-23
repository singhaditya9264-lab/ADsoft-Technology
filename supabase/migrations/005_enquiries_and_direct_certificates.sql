-- Run after 004.

-- 1) Client enquiries from the Contact page (inserted by the server only)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  company text,
  service text not null,
  budget text,
  timeline text,
  message text not null,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  admin_notes text,
  created_at timestamptz not null default now()
);
alter table public.enquiries enable row level security;
create policy "enquiries read" on public.enquiries for select to authenticated
  using (public.has_perm('enquiries'));
create policy "enquiries update" on public.enquiries for update to authenticated
  using (public.has_perm('enquiries')) with check (public.has_perm('enquiries'));

-- 2) New permission name for admins
alter table public.admin_permissions drop constraint if exists admin_permissions_permission_check;
alter table public.admin_permissions add constraint admin_permissions_permission_check check (permission in
  ('all','students','applications','courses','payments','certificates','eligibility','placements','content','activity','enquiries'));

-- 3) Certificates are now generated directly by admins (no student account needed)
alter table public.certificates alter column student_id drop not null;
alter table public.certificates add column if not exists application_id uuid unique references public.applications(id) on delete set null;