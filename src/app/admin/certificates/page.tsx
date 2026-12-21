import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { generateCertificate, reviewRequest, revokeCertificate } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { fmtDate } from '@/lib/format'

export default async function AdminCertificates({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('certificates')
  const supabase = await createClient()
  const db = createAdminClient()

  const [{ data: reqs }, { data: certs }, { data: approvedPays }] = await Promise.all([
    supabase.from('certificate_requests').select('*, profiles!student_id(full_name), courses(title, duration)').order('created_at', { ascending: false }).limit(200),
    supabase.from('certificates').select('*').order('created_at', { ascending: false }).limit(200),
    db.from('payments').select('cert_request_id').eq('status', 'approved').not('cert_request_id', 'is', null),
  ])
  const paid = new Set((approvedPays ?? []).map((p: any) => p.cert_request_id))
  const issued = new Set((certs ?? []).map((c: any) => c.request_id))
  const readyToIssue = (reqs ?? []).filter((r: any) => r.status === 'approved' && !issued.has(r.id))
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Certificates</h1>
      <Flash error={sp.error} msg={sp.msg} />

      <section className="stack">
        <h2>1. Certificate requests</h2>
        <p className="muted">Verify the payment first (Payments page), check eligibility, then approve or reject. Instant requests cannot be approved without an approved payment.</p>
        <div className="table-wrap"><table>
          <thead><tr><th>Student</th><th>Program</th><th>Type</th><th>Payment</th><th>Status</th><th>Decision</th></tr></thead>
          <tbody>
            {(reqs ?? []).map((r: any) => (
              <tr key={r.id}>
                <td>{r.profiles?.full_name}<br /><span className="muted small">{fmtDate(r.created_at)}</span></td>
                <td>{r.courses?.title}</td>
                <td>{r.type === 'instant' ? 'Instant' : 'Regular'}</td>
                <td>{paid.has(r.id) ? <span className="badge badge-approved">Approved</span> : <span className="badge badge-pending">Not verified</span>}</td>
                <td><StatusBadge status={r.status} /></td>
                <td>
                  <form action={reviewRequest} className="inline-form">
                    <input type="hidden" name="id" value={r.id} />
                    <input type="text" name="notes" placeholder="Note (optional)" defaultValue={r.admin_notes ?? ''} maxLength={300} aria-label="Note" />
                    <label className="check small"><input type="checkbox" name="eligibility_checked" /> Eligibility checked</label>
                    <button className="btn btn-secondary btn-sm" type="submit" name="decision" value="approved">Approve</button>
                    <button className="btn btn-danger btn-sm" type="submit" name="decision" value="rejected">Reject</button>
                  </form>
                </td>
              </tr>
            ))}
            {!reqs?.length && <tr><td colSpan={6} className="muted">No requests yet.</td></tr>}
          </tbody>
        </table></div>
      </section>

      <section className="stack">
        <h2>2. Generate certificates for approved requests</h2>
        {readyToIssue.length === 0 && <p className="muted">No approved requests are waiting.</p>}
        {readyToIssue.map((r: any) => (
          <div className="card" key={r.id}>
            <form action={generateCertificate} className="form form-wide">
              <input type="hidden" name="request_id" value={r.id} />
              <div className="row">
                <div className="field"><label>Name on certificate</label><input name="student_name" type="text" defaultValue={r.profiles?.full_name} required maxLength={100} /></div>
                <div className="field"><label>Internship title</label><input name="internship_title" type="text" defaultValue={r.courses?.title} required maxLength={150} /></div>
              </div>
              <div className="row">
                <div className="field"><label>Duration</label><input name="duration" type="text" defaultValue={r.courses?.duration ?? ''} required maxLength={60} /></div>
                <div className="field"><label>Issue date</label><input name="issue_date" type="date" defaultValue={today} required /></div>
              </div>
              <p className="muted small">Use English (Latin) letters for the name; the PDF fonts do not support other scripts.</p>
              <button className="btn btn-primary" type="submit">Generate certificate</button>
            </form>
          </div>
        ))}
      </section>

      <section className="stack">
        <h2>3. Issued certificates</h2>
        <div className="table-wrap"><table>
          <thead><tr><th>Certificate ID</th><th>Student</th><th>Program</th><th>Issued</th><th>Status</th><th>Actions</th></tr></thead>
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
