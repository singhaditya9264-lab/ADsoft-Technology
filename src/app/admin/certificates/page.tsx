import Link from 'next/link'
import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { generateCertificate, revokeCertificate } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { fmtDate } from '@/lib/format'

export default async function AdminCertificates({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; msg?: string; app?: string }>
}) {
  const sp = await searchParams
  await requireAdmin('certificates')
  const supabase = await createClient()
  const { data: certs } = await supabase.from('certificates').select('*').order('created_at', { ascending: false }).limit(200)

  // Optional prefill from an approved application (link from the Applications page)
  let prefill: { id: string; name: string; title: string; duration: string } | null = null
  if (sp.app && /^[0-9a-f-]{36}$/i.test(sp.app)) {
    const { data: a } = await createAdminClient()
      .from('applications')
      .select('id, full_name, courses(title, duration)')
      .eq('id', sp.app)
      .maybeSingle()
    if (a) {
      const c: any = Array.isArray(a.courses) ? a.courses[0] : a.courses
      prefill = { id: a.id, name: a.full_name ?? '', title: c?.title ?? '', duration: c?.duration ?? '' }
    }
  }
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Certificates</h1>
      <Flash error={sp.error} msg={sp.msg} />

      <section className="card">
        <h2>Generate a certificate</h2>
        <p className="muted small">
          Check the student&apos;s eligibility first. Payment alone never qualifies a student. You can also start from an
          approved application on the <Link href="/admin/applications">Applications</Link> page.
        </p>
        <form action={generateCertificate} className="form form-wide" key={prefill?.id ?? 'blank'}>
          <input type="hidden" name="application_id" value={prefill?.id ?? ''} />
          <div className="row">
            <div className="field"><label htmlFor="student_name">Name on certificate</label><input id="student_name" name="student_name" type="text" defaultValue={prefill?.name ?? ''} required maxLength={100} /></div>
            <div className="field"><label htmlFor="internship_title">Internship title</label><input id="internship_title" name="internship_title" type="text" defaultValue={prefill?.title ?? ''} required maxLength={150} /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="duration">Duration</label><input id="duration" name="duration" type="text" defaultValue={prefill?.duration ?? ''} placeholder="e.g. 3 months" required maxLength={60} /></div>
            <div className="field"><label htmlFor="issue_date">Issue date</label><input id="issue_date" name="issue_date" type="date" defaultValue={today} required /></div>
          </div>
          <label className="check"><input type="checkbox" name="eligibility_checked" required /> I have checked this student&apos;s eligibility</label>
          <p className="muted small">Use English (Latin) letters for the name; the PDF fonts do not support other scripts.</p>
          <button className="btn btn-primary" type="submit">Generate certificate</button>
        </form>
      </section>

      <section className="stack">
        <h2>Issued certificates</h2>
        <div className="table-wrap"><table>
          <thead><tr><th>Certificate ID</th><th>Name</th><th>Program</th><th>Issued</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {(certs ?? []).map((c: any) => (
              <tr key={c.id}>
                <td>{c.certificate_id}</td><td>{c.student_name}</td><td>{c.internship_title}</td><td>{fmtDate(c.issue_date)}</td>
                <td><StatusBadge status={c.status} />{c.revoked_reason && <><br /><span className="muted small">{c.revoked_reason}</span></>}</td>
                <td>
                  <a className="btn btn-outline btn-sm" href={`/api/certificates/${c.id}/pdf`}>Download PDF</a>
                  {c.status === 'valid' && (
                    <form action={revokeCertificate} className="inline-form" style={{ marginTop: '.4rem' }}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="text" name="reason" placeholder="Reason for revoking" required minLength={3} maxLength={300} aria-label="Reason" />
                      <button className="btn btn-danger btn-sm" type="submit">Revoke</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {!certs?.length && <tr><td colSpan={6} className="muted">No certificates issued yet.</td></tr>}
          </tbody>
        </table></div>
      </section>
    </div>
  )
}