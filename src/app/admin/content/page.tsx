import Flash from '@/components/Flash'
import { saveContent } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export default async function AdminContent({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('content')
  const supabase = await createClient()
  const { data } = await supabase.from('site_content').select('key, value')
  const c = Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value]))
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Website content</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <form action={saveContent} className="form">
        <div className="field"><label htmlFor="upi_id">Company UPI ID</label><input id="upi_id" name="upi_id" type="text" maxLength={80} defaultValue={c.upi_id ?? ''} /></div>
        <div className="field">
          <label htmlFor="upi_qr_url">UPI QR image path or URL</label>
          <input id="upi_qr_url" name="upi_qr_url" type="text" maxLength={300} defaultValue={c.upi_qr_url ?? ''} placeholder="/upi-qr.png" />
          <span className="muted small">Put the QR image in the project&apos;s public folder (e.g. public/upi-qr.png) and enter /upi-qr.png here.</span>
        </div>
        <button className="btn btn-primary" type="submit">Save</button>
      </form>
    </div>
  )
}
