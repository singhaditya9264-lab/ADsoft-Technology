import Flash from '@/components/Flash'
import UpiBox from '@/components/UpiBox'
import { submitPayment } from '@/actions/student'
import { requireUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export default async function PaymentPage({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  const { user } = await requireUser()
  const supabase = await createClient()
  const [apps, reqs, content] = await Promise.all([
    supabase.from('applications').select('id, courses(title)').eq('student_id', user.id).neq('status', 'rejected'),
    supabase.from('certificate_requests').select('id, type, courses(title)').eq('student_id', user.id).neq('status', 'rejected'),
    supabase.from('site_content').select('key, value').in('key', ['upi_id', 'upi_qr_url']),
  ])
  const c = Object.fromEntries((content.data ?? []).map((r: any) => [r.key, r.value]))
  const t = (r: any) => (Array.isArray(r.courses) ? r.courses[0]?.title : r.courses?.title)
  const today = new Date().toISOString().slice(0, 10)
  const hasOptions = (apps.data?.length ?? 0) + (reqs.data?.length ?? 0) > 0

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Submit payment</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <UpiBox upiId={c.upi_id ?? ''} qrUrl={c.upi_qr_url ?? ''} />
      {!hasOptions ? (
        <div className="alert alert-info">Submit an internship application or a certificate request first, then add your payment details here.</div>
      ) : (
        <form action={submitPayment} className="form form-wide" encType="multipart/form-data">
          <div className="field">
            <label htmlFor="ref">This payment is for</label>
            <select id="ref" name="ref" required defaultValue="">
              <option value="" disabled>Select</option>
              {apps.data?.map((a: any) => <option key={a.id} value={`app:${a.id}`}>Internship application: {t(a)}</option>)}
              {reqs.data?.map((r: any) => <option key={r.id} value={`req:${r.id}`}>{r.type === 'instant' ? 'Instant' : 'Regular'} certificate request: {t(r)}</option>)}
            </select>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="amount">Amount paid (₹)</label><input id="amount" name="amount" type="number" step="0.01" min="1" max="1000000" required /></div>
            <div className="field"><label htmlFor="payment_date">Payment date</label><input id="payment_date" name="payment_date" type="date" max={today} required /></div>
          </div>
          <div className="field"><label htmlFor="txn_id">UPI transaction ID</label><input id="txn_id" name="txn_id" type="text" required minLength={6} maxLength={40} autoComplete="off" /></div>
          <div className="field">
            <label htmlFor="screenshot">Payment screenshot (JPG, PNG, WebP or PDF, up to 4 MB)</label>
            <input id="screenshot" name="screenshot" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required />
          </div>
          <p className="muted small">Payment is verified manually. Paying does not automatically issue a certificate.</p>
          <button className="btn btn-primary" type="submit">Submit payment details</button>
        </form>
      )}
    </div>
  )
}
