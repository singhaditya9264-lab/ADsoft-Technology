import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { createClient } from '@/lib/supabase/server'
import { breadcrumbLd, buildMetadata, organizationLd } from '@/lib/seo'
import { fmtMoney } from '@/lib/format'
import { SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'
export const metadata = buildMetadata({
  title: 'Career: Internship & Training Programs',
  description: `Career, internship and training programs at ${SITE.name}, Lucknow. See programs, duration, fees and certificate eligibility.`,
  path: '/career',
})

type Course = { id: string; title: string; description: string | null; duration: string | null; fee: number | null }

export default async function CareerPage() {
  const supabase = await createClient()
  const [{ data: courses }, { data: rules }] = await Promise.all([
    supabase.from('courses').select('id, title, description, duration, fee').eq('is_active', true).order('created_at'),
    supabase.from('eligibility_rules').select('id, rule_text').eq('is_active', true).order('display_order'),
  ])
  const list = (courses ?? []) as Course[]

  const courseLd = list.map((c) => ({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.title,
    description: c.description || `${c.title} program by ${SITE.name}`,
    provider: { '@type': 'Organization', name: SITE.name, url: SITE.url, sameAs: organizationLd.sameAs },
  }))

  return (
    <div className="container section">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Career', path: '/career' }])} />
      {courseLd.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <div className="section-head">
        <h1>Career</h1>
        <p className="muted">
          Our internship and training programs are fee-based and paid for by the student. No stipend is provided. After you
          apply, our team will contact you with the next steps and payment details.
        </p>
      </div>

      <section aria-labelledby="programs" className="stack">
        <h2 id="programs">Available programs</h2>
        {list.length === 0 ? (
          <div className="alert alert-info">Programs will be announced soon. Contact us for the latest details.</div>
        ) : (
          <div className="grid grid-3">
            {list.map((c) => (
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
                  <Link href={`/career/apply?course=${c.id}`} className="btn btn-primary">Apply now</Link>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="eligibility" style={{ paddingBottom: 0 }}>
        <h2 id="eligibility">Certificate eligibility</h2>
        {rules && rules.length > 0 ? (
          <ol className="list-clean">
            {rules.map((r: { id: string; rule_text: string }) => (
              <li key={r.id}>{r.rule_text}</li>
            ))}
          </ol>
        ) : (
          <p className="muted">Certificate eligibility rules will be published here soon.</p>
        )}
        <p className="muted small">A certificate is issued only after our team approves it. Payment alone does not generate a certificate.</p>
      </section>
    </div>
  )
}