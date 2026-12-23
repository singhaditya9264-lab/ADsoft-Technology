-- Only needed if you ran an older 001_schema.sql that did not have these columns.
alter table public.profiles add column if not exists father_name text;
alter table public.profiles add column if not exists marketing_consent boolean not null default false;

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
