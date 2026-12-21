import Link from 'next/link'
import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { requireUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { fmtDate, fmtMoney } from '@/lib/format'

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  const { user, profile } = await requireUser()
  const supabase = await createClient()

  const [apps, pays, reqs, certs] = await Promise.all([
    supabase.from('applications').select('id, status, admin_notes, created_at, courses(title)').eq('student_id', user.id).order('created_at', { ascending: false }),
    supabase.from('payments').select('id, amount, txn_id, payment_date, status, admin_notes, created_at').eq('student_id', user.id).order('created_at', { ascending: false }),
    supabase.from('certificate_requests').select('id, type, status, admin_notes, created_at, courses(title)').eq('student_id', user.id).order('created_at', { ascending: false }),
    supabase.from('certificates').select('id, certificate_id, internship_title, issue_date, status').eq('student_id', user.id).order('created_at', { ascending: false }),
  ])

  const title = (r: { courses: { title: string } | { title: string }[] | null }) =>
    Array.isArray(r.courses) ? r.courses[0]?.title : r.courses?.title

  return (
    <div className="stack">
      <div>
        <h1 style={{ fontSize: '1.8rem' }}>Welcome, {profile.full_name}</h1>
        <p className="muted">Track your applications, payments and certificates here.</p>
      </div>
      <Flash error={sp.error} msg={sp.msg} />

      <section>
        <h2>Applications</h2>
        {!apps.data?.length ? (
          <p className="muted">No applications yet. <Link href="/dashboard/apply">Apply for an internship</Link>.</p>
        ) : (
          <div className="table-wrap"><table>
            <thead><tr><th>Program</th><th>Applied on</th><th>Status</th><th>Note from team</th></tr></thead>
            <tbody>
              {apps.data.map((a: any) => (
                <tr key={a.id}><td>{title(a)}</td><td>{fmtDate(a.created_at)}</td><td><StatusBadge status={a.status} /></td><td>{a.admin_notes || '—'}</td></tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>

      <section>
        <h2>Payments</h2>
        {!pays.data?.length ? (
          <p className="muted">No payments submitted. <Link href="/dashboard/payment">Submit payment details</Link>.</p>
        ) : (
          <div className="table-wrap"><table>
            <thead><tr><th>Amount</th><th>Transaction ID</th><th>Payment date</th><th>Status</th><th>Note from team</th></tr></thead>
            <tbody>
              {pays.data.map((p: any) => (
                <tr key={p.id}><td>{fmtMoney(p.amount)}</td><td>{p.txn_id}</td><td>{fmtDate(p.payment_date)}</td><td><StatusBadge status={p.status} /></td><td>{p.admin_notes || '—'}</td></tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>

      <section>
        <h2>Certificate requests and eligibility</h2>
        {!reqs.data?.length ? (
          <p className="muted">No requests yet. <Link href="/dashboard/certificates">Request a certificate</Link>.</p>
        ) : (
          <div className="table-wrap"><table>
            <thead><tr><th>Program</th><th>Type</th><th>Requested on</th><th>Status</th><th>Note from team</th></tr></thead>
            <tbody>
              {reqs.data.map((r: any) => (
                <tr key={r.id}><td>{title(r)}</td><td>{r.type === 'instant' ? 'Instant' : 'Regular'}</td><td>{fmtDate(r.created_at)}</td><td><StatusBadge status={r.status} /></td><td>{r.admin_notes || '—'}</td></tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>

      <section>
        <h2>Your certificates</h2>
        {!certs.data?.length ? (
          <p className="muted">Approved certificates will appear here for download.</p>
        ) : (
          <div className="table-wrap"><table>
            <thead><tr><th>Certificate ID</th><th>Program</th><th>Issued</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {certs.data.map((c: any) => (
                <tr key={c.id}>
                  <td>{c.certificate_id}</td><td>{c.internship_title}</td><td>{fmtDate(c.issue_date)}</td><td><StatusBadge status={c.status} /></td>
                  <td>{c.status === 'valid' ? <a className="btn btn-outline btn-sm" href={`/api/certificates/${c.id}/pdf`}>Download PDF</a> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>
    </div>
  )
}
