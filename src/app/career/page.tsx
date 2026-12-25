import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { createClient } from '@/lib/supabase/server'
import { breadcrumbLd, buildMetadata, organizationLd } from '@/lib/seo'
import { fmtMoney } from '@/lib/format'
import { LMS_URL, SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'
export const metadata = buildMetadata({
  title: 'Career: Jobs, Internship & Training',
  description: `Job openings, internship and training programs at ${SITE.name}, Lucknow.`,
  path: '/career',
})

type Program = { id: string; title: string; description: string | null; duration: string | null; fee: number | null }
type Job = { id: string; title: string; location: string | null; job_type: string; experience: string | null; description: string | null; created_at: string }

const EMPLOYMENT: Record<string, string> = { 'Full-time': 'FULL_TIME', 'Part-time': 'PART_TIME', Contract: 'CONTRACTOR' }

export default async function CareerPage() {
  const supabase = await createClient()
  const [{ data: programs }, { data: jobs }] = await Promise.all([
    supabase.from('courses').select('id, title, description, duration, fee').eq('is_active', true).order('created_at'),
    supabase
      .from('jobs')
      .select('id, title, location, job_type, experience, description, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
  ])
  const programList = (programs ?? []) as Program[]
  const jobList = (jobs ?? []) as Job[]

  const courseLd = programList.map((c) => ({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.title,
    description: c.description || `${c.title} program by ${SITE.name}`,
    provider: { '@type': 'Organization', name: SITE.name, url: SITE.url, sameAs: organizationLd.sameAs },
  }))
  const jobLd = jobList.map((j) => ({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: j.title,
    description: j.description || `${j.title} at ${SITE.name}`,
    datePosted: j.created_at.slice(0, 10),
    employmentType: EMPLOYMENT[j.job_type] ?? 'OTHER',
    hiringOrganization: { '@type': 'Organization', name: SITE.name, sameAs: SITE.url, logo: `${SITE.url}/logo.png` },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: j.location || SITE.address.city,
        addressRegion: SITE.address.region,
        addressCountry: SITE.address.country,
      },
    },
  }))

  return (
    <div className="container section">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Career', path: '/career' }])} />
      {courseLd.map((d, i) => <JsonLd key={`c${i}`} data={d} />)}
      {jobLd.map((d, i) => <JsonLd key={`j${i}`} data={d} />)}

      <div className="section-head">
        <h1>Career</h1>
        <p className="muted">Join our team, or learn with us through our internship and training programs.</p>
      </div>

      <section aria-labelledby="internships" className="stack">
        <div>
          <h2 id="internships">Internship and training programs</h2>
          <p className="muted">
            These programs are fee-based and paid for by the student. No stipend is provided. Applications, registration and
            login are on our learning portal (LMS).
          </p>
        </div>
        {programList.length === 0 ? (
          <div className="alert alert-info">Programs will be announced soon. Contact us for the latest details.</div>
        ) : (
          <div className="grid grid-3">
            {programList.map((c) => (
              <article className="card card-accent" key={c.id}>
                <h3>{c.title}</h3>
                {c.description && <p className="muted">{c.description}</p>}
                <dl className="dl">
                  <dt>Duration</dt>
                  <dd>{c.duration || 'To be announced'}</dd>
                  <dt>Fee</dt>
                  <dd>{fmtMoney(c.fee)}</dd>
                </dl>
                <p style={{ marginTop: '1rem' }}>
                  {LMS_URL ? (
                    // Full redirect (same tab) to the LMS, where students register and log in
                    <a href={LMS_URL} className="btn btn-primary">Apply now</a>
                  ) : (
                    <span className="btn btn-outline" aria-disabled="true" style={{ opacity: 0.7, cursor: 'not-allowed' }}>Coming soon</span>
                  )}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="jobs" style={{ paddingBottom: 0 }}>
        <div className="stack">
          <h2 id="jobs">Job openings</h2>
          {jobList.length === 0 ? (
            <div className="alert alert-info">No openings right now. Please check back soon or contact us.</div>
          ) : (
            <div className="grid grid-2">
              {jobList.map((j) => (
                <article className="card card-accent" key={j.id}>
                  <h3>{j.title}</h3>
                  <p className="muted small">
                    {[j.job_type, j.location, j.experience && `Experience: ${j.experience}`].filter(Boolean).join(' · ')}
                  </p>
                  {j.description && <p style={{ whiteSpace: 'pre-line' }}>{j.description}</p>}
                  <p style={{ marginTop: '1rem' }}>
                    <Link href={`/career/apply?job=${j.id}`} className="btn btn-primary">Apply for this job</Link>
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}