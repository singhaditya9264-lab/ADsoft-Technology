-- Run AFTER you have registered on the website with your admin email.
-- Replace the email below, then run in Supabase -> SQL Editor.

update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'your-admin-email@example.com');

insert into public.admin_permissions (admin_id, permission)
select id, 'all' from auth.users where email = 'your-admin-email@example.com'
on conflict do nothing;

-- To create a limited admin instead, give specific permissions, for example:
-- insert into public.admin_permissions (admin_id, permission)
-- select id, p from auth.users, unnest(array['payments','certificates']) p
-- where email = 'staff@example.com';
-- Available: all, students, applications, courses, payments, certificates,
--            eligibility, placements, content, activity
