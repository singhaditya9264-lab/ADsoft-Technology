# ADSoft Technology Pvt. Ltd. — Official Website

Next.js (App Router) + TypeScript + Supabase (Auth, PostgreSQL, private Storage), deployed on Vercel.
Manual UPI payments only. No payment gateway.

## 1. Run locally

```bash
npm install
cp .env.example .env.local      # then fill the values (step 2)
npm run dev                     # http://localhost:3000
```

## 2. Supabase setup

1. Create a project at supabase.com.
2. **SQL Editor** → paste and run `supabase/migrations/001_schema.sql` (tables, security rules, private storage bucket).
3. **Project Settings → API**: copy the Project URL, `anon` key and `service_role` key into `.env.local`.
   The `service_role` key is secret. Never put it in frontend code or commit it.
4. **Authentication → URL Configuration**: Site URL = your site URL; add `http://localhost:3000/**` and your Vercel URL to Redirect URLs.
5. **Authentication → Providers → Email**: keep "Confirm email" on.
6. Register on the website with your admin email, then edit `supabase/migrations/002_make_first_admin.sql` (your email) and run it.
   You can now log in and are sent to `/admin`.

## 3. Add real information (placeholders until then)

| What | Where |
|---|---|
| UPI ID and QR | Admin → Website content (put the QR image in `public/`, e.g. `public/upi-qr.png`) |
| Courses, fees, duration | Admin → Courses & fees (nothing is hardcoded; courses stay hidden until marked Active) |
| Eligibility rules | Admin → Eligibility rules |
| Placements | Admin → Placements (only verified records; names only with consent) |
| Services text on Home | `src/lib/site.ts` (`SERVICES`): edit to match what you really offer |

Not published on purpose: refund policy (waiting for final wording), placement numbers, testimonials, achievements.

## 3b. MongoDB copy for marketing (optional)

Supabase stays the main database. If you set `MONGODB_URI`, the basic details of every student are also saved in MongoDB
(collection `student_contacts`): name, father's name, email, phone, and college (added when the student submits an application).
The registration page shows a short notice that these details are stored and used to contact the student.

1. Create a free cluster on MongoDB Atlas and a database user.
2. Atlas → Network Access: allow access from anywhere (`0.0.0.0/0`), because Vercel has no fixed IP.
3. Copy the connection string into `MONGODB_URI` (locally in `.env.local`, and in Vercel environment variables).
4. Students who registered before you connected MongoDB: run once `node --env-file=.env.local scripts/backfill-mongo.mjs` (Node 20.6 or newer). It is safe to run again.
5. If a student asks to be removed, delete their document from MongoDB.
6. Already ran `001_schema.sql` earlier? Run `supabase/migrations/003_add_marketing_fields.sql` once instead of re-running 001.

If MongoDB is down or not configured, registration and applications still work normally.

## 4. Workflows

**Student:** Register → Login → Apply → Pay by UPI and submit amount, transaction ID, date, screenshot → track status in dashboard → download certificate after admin approval.

**Admin:** Payments (view screenshot, approve/reject; duplicate transaction IDs are flagged) → Certificates (approve request after checking eligibility → generate → download/revoke). Instant requests cannot be approved without an approved payment, and payment alone never creates a certificate.

**Verification:** `/verify` or the QR on the certificate → shows Valid, Revoked (invalid) or Not found.

## 5. Deploy to Vercel

1. Push the project to GitHub and import it in Vercel.
2. Add the 4 environment variables from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to your real domain).
3. Deploy, then add the domain in Supabase Redirect URLs.

## 6. SEO (built in)

Per-page title/description/canonical/Open Graph/Twitter metadata, `sitemap.xml`, `robots.txt`, JSON-LD (Organization + LocalBusiness, Course, BreadcrumbList), `noindex` on login, register, dashboard, admin and individual certificate results, system font stack and `next/image` for speed.
After launch: submit `/sitemap.xml` in Google Search Console and create a Google Business Profile for the Gomti Nagar address.
Check the LinkedIn URL in `src/lib/site.ts` is your real company page.

## 7. Security notes

- Row Level Security on every table; students see only their own records; admin features check permissions on every server action and page.
- Roles are never accepted from forms; new accounts are always students.
- Payment screenshots: private bucket, type checked by file contents, 4 MB limit, admin-only short-lived signed links.
- Service-role key is used only in server code (`src/lib/supabase/admin.ts`, marked `server-only`).
- Inputs validated with Zod. Uploads limited to 4 MB because Vercel allows about 4.5 MB per request.
- Certificate PDFs use Latin letters only (built-in PDF fonts).

## 8. Project structure

```
src/app/            pages (public, login, register, dashboard, admin, api)
src/actions/        server actions (auth, student, admin)
src/components/     Header, Footer, JsonLd, Flash, StatusBadge, UpiBox
src/lib/            supabase clients, auth guards, validation, SEO, certificate PDF
supabase/migrations SQL
```
