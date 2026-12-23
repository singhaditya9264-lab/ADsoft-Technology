-- ADSoft Technology website: schema, Row Level Security and storage.
-- Run this whole file once in Supabase -> SQL Editor.

create extension if not exists pgcrypto;

-- ───────────── Tables ─────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  father_name text,
  marketing_consent boolean not null default false,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create table public.admin_permissions (
  admin_id uuid not null references public.profiles(id) on delete cascade,
  permission text not null check (permission in
    ('all','students','applications','courses','payments','certificates','eligibility','placements','content','activity')),
  primary key (admin_id, permission)
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  duration text,
  fee numeric(10,2) check (fee is null or fee >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  college text not null,
  qualification text not null,
  branch text,
  year text,
  city text,
  message text,
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','rejected')),
  admin_notes text,
  created_at timestamptz not null default now()
);

create table public.certificate_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  type text not null check (type in ('regular','instant')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_notes text,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  cert_request_id uuid references public.certificate_requests(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  txn_id text not null,
  payment_date date not null,
  screenshot_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  duplicate_flag boolean not null default false,
  admin_notes text,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint payment_has_one_reference check ((application_id is not null)::int + (cert_request_id is not null)::int = 1)
);
create index payments_txn_idx on public.payments (lower(txn_id));

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_id text not null unique,
  student_id uuid not null references public.profiles(id) on delete restrict,
  request_id uuid unique references public.certificate_requests(id) on delete restrict,
  student_name text not null,
  internship_title text not null,
  duration text not null,
  issue_date date not null,
  status text not null default 'valid' check (status in ('valid','revoked')),
  revoked_reason text,
  revoked_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.eligibility_rules (
  id uuid primary key default gen_random_uuid(),
  rule_text text not null,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.placements (
  id uuid primary key default gen_random_uuid(),
  student_name text,
  company text not null,
  details text,
  consent_given boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint name_needs_consent check (student_name is null or consent_given)
);

create table public.site_content (key text primary key, value text not null default '');

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

-- ───────────── Helper functions ─────────────
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create or replace function public.has_perm(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() and exists (
    select 1 from public.admin_permissions where admin_id = auth.uid() and permission in ('all', p))
$$;

-- New sign-ups always become students. Role is never read from user input.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, father_name, marketing_consent)
  values (new.id,
          coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'Student'),
          nullif(trim(new.raw_user_meta_data->>'phone'), ''),
          nullif(trim(new.raw_user_meta_data->>'father_name'), ''),
          coalesce((new.raw_user_meta_data->>'marketing_consent') = 'true', false));
            return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Flags every payment that shares a transaction ID with another payment.
create or replace function public.payments_flag_duplicates() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.duplicate_flag := exists (select 1 from public.payments where lower(txn_id) = lower(new.txn_id));
  if new.duplicate_flag then
    update public.payments set duplicate_flag = true where lower(txn_id) = lower(new.txn_id);
  end if;
  return new;
end $$;
create trigger payments_flag_duplicates before insert on public.payments
  for each row execute function public.payments_flag_duplicates();

-- ───────────── Row Level Security ─────────────
alter table public.profiles enable row level security;
alter table public.admin_permissions enable row level security;
alter table public.courses enable row level security;
alter table public.applications enable row level security;
alter table public.certificate_requests enable row level security;
alter table public.payments enable row level security;
alter table public.certificates enable row level security;
alter table public.eligibility_rules enable row level security;
alter table public.placements enable row level security;
alter table public.site_content enable row level security;
alter table public.activity_logs enable row level security;

-- profiles (no insert/update/delete policies: changed only by trigger or by you in SQL)
create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- admin_permissions (managed in SQL only)
create policy "own permissions read" on public.admin_permissions for select to authenticated
  using (admin_id = auth.uid() or public.has_perm('all'));

-- courses
create policy "courses read" on public.courses for select to anon, authenticated
  using (is_active or public.is_admin());
create policy "courses write" on public.courses for all to authenticated
  using (public.has_perm('courses')) with check (public.has_perm('courses'));

-- applications
create policy "applications read" on public.applications for select to authenticated
  using (student_id = auth.uid() or public.has_perm('applications'));
create policy "applications insert" on public.applications for insert to authenticated
  with check (student_id = auth.uid() and status = 'submitted' and admin_notes is null);
create policy "applications admin update" on public.applications for update to authenticated
  using (public.has_perm('applications')) with check (public.has_perm('applications'));

-- certificate_requests
create policy "requests read" on public.certificate_requests for select to authenticated
  using (student_id = auth.uid() or public.has_perm('certificates'));
create policy "requests insert" on public.certificate_requests for insert to authenticated
  with check (student_id = auth.uid() and status = 'pending' and admin_notes is null);
create policy "requests admin update" on public.certificate_requests for update to authenticated
  using (public.has_perm('certificates')) with check (public.has_perm('certificates'));

-- payments
create policy "payments read" on public.payments for select to authenticated
  using (student_id = auth.uid() or public.has_perm('payments'));
create policy "payments insert" on public.payments for insert to authenticated
  with check (student_id = auth.uid() and status = 'pending' and verified_by is null and verified_at is null and admin_notes is null);
create policy "payments admin update" on public.payments for update to authenticated
  using (public.has_perm('payments')) with check (public.has_perm('payments'));

-- certificates (public verification goes through the server, not through RLS)
create policy "certificates read" on public.certificates for select to authenticated
  using (student_id = auth.uid() or public.has_perm('certificates'));
create policy "certificates write" on public.certificates for all to authenticated
  using (public.has_perm('certificates')) with check (public.has_perm('certificates'));

-- eligibility rules
create policy "rules read" on public.eligibility_rules for select to anon, authenticated
  using (is_active or public.is_admin());
create policy "rules write" on public.eligibility_rules for all to authenticated
  using (public.has_perm('eligibility')) with check (public.has_perm('eligibility'));

-- placements
create policy "placements read" on public.placements for select to anon, authenticated
  using (is_published or public.is_admin());
create policy "placements write" on public.placements for all to authenticated
  using (public.has_perm('placements')) with check (public.has_perm('placements'));

-- site content
create policy "content read" on public.site_content for select to anon, authenticated using (true);
create policy "content write" on public.site_content for all to authenticated
  using (public.has_perm('content')) with check (public.has_perm('content'));

-- activity logs (rows are written by the server with the service role)
create policy "activity read" on public.activity_logs for select to authenticated
  using (public.has_perm('activity'));

-- ───────────── Private storage for payment screenshots ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-screenshots', 'payment-screenshots', false, 4194304,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "students upload own screenshots" on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-screenshots' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own or authorised admin reads screenshots" on storage.objects for select to authenticated
  using (bucket_id = 'payment-screenshots'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.has_perm('payments')));

-- ───────────── Placeholders (replace later in Admin → Website content) ─────────────
insert into public.site_content (key, value) values
  ('upi_id', ''),
  ('upi_qr_url', '/upi-qr-placeholder.svg')
on conflict (key) do nothing;
