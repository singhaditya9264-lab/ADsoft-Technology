import Flash from '@/components/Flash'
import { createCertificateRequest } from '@/actions/student'
import { requireUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireUser()
  const supabase = await createClient()
  const [courses, rules] = await Promise.all([
    supabase.from('courses').select('id, title').eq('is_active', true).order('created_at'),
    supabase.from('eligibility_rules').select('id, rule_text').eq('is_active', true).order('display_order'),
  ])

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Request a certificate</h1>
      <Flash error={sp.error} msg={sp.msg} />

      <section className="card">
        <h2>Eligibility rules</h2>
        {rules.data?.length ? (
          <ol className="list-clean">{rules.data.map((r: any) => <li key={r.id}>{r.rule_text}</li>)}</ol>
        ) : (
          <p className="muted">Eligibility rules will be published soon.</p>
        )}
        <p className="muted small">Our team checks eligibility and approves every request. Payment alone never generates a certificate.</p>
      </section>

      {!courses.data?.length ? (
        <div className="alert alert-info">No programs are available for certificate requests right now.</div>
      ) : (
        <form action={createCertificateRequest} className="form">
          <div className="field">
            <label htmlFor="course_id">Program</label>
            <select id="course_id" name="course_id" required defaultValue="">
              <option value="" disabled>Select a program</option>
              {courses.data.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="type">Request type</label>
            <select id="type" name="type" required defaultValue="regular">
              <option value="regular">Regular certificate</option>
              <option value="instant">Instant certificate (payment required)</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit">Submit request</button>
        </form>
      )}
    </div>
  )
}
