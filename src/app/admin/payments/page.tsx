import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { reviewPayment } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { fmtDate, fmtMoney } from '@/lib/format'

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('payments')
  const supabase = await createClient()
  const { data } = await supabase
    .from('payments')
    .select('*, profiles!student_id(full_name, phone), applications(courses(title)), certificate_requests(type, courses(title))')
    .order('created_at', { ascending: false })
    .limit(200)

  // Screenshots live in a private bucket. Short-lived signed links are created only for verified admins (checked above).
  const storage = createAdminClient().storage.from('payment-screenshots')
  const rows = await Promise.all(
    (data ?? []).map(async (p: any) => ({ ...p, url: (await storage.createSignedUrl(p.screenshot_path, 300)).data?.signedUrl ?? null })),
  )
  const forWhat = (p: any) =>
    p.applications ? `Application: ${p.applications.courses?.title ?? ''}` : `${p.certificate_requests?.type === 'instant' ? 'Instant' : 'Regular'} certificate: ${p.certificate_requests?.courses?.title ?? ''}`

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Payment verification</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <p className="muted">Check each payment against your UPI statement before approving. Screenshot links expire after 5 minutes; reload the page for a new link.</p>
      <div className="table-wrap"><table>
        <thead><tr><th>Student</th><th>For</th><th>Amount</th><th>Transaction</th><th>Screenshot</th><th>Status</th><th>Decision</th></tr></thead>
        <tbody>
          {rows.map((p: any) => (
            <tr key={p.id}>
              <td><strong>{p.profiles?.full_name}</strong><br /><span className="muted small">{p.profiles?.phone}</span></td>
              <td>{forWhat(p)}</td>
              <td>{fmtMoney(p.amount)}</td>
              <td>{p.txn_id}<br /><span className="muted small">Paid {fmtDate(p.payment_date)}</span>{p.duplicate_flag && <><br /><span className="badge badge-flag">Duplicate transaction ID</span></>}</td>
              <td>{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">View</a> : '—'}</td>
              <td><StatusBadge status={p.status} /></td>
              <td>
                <form action={reviewPayment} className="inline-form">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="text" name="notes" placeholder="Note (optional)" defaultValue={p.admin_notes ?? ''} maxLength={300} aria-label="Note" />
                  <button className="btn btn-secondary btn-sm" type="submit" name="decision" value="approved">Approve</button>
                  <button className="btn btn-danger btn-sm" type="submit" name="decision" value="rejected">Reject</button>
                </form>
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={7} className="muted">No payments submitted yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  )
}
