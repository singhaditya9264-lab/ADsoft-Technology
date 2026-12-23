import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { updateEnquiry } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { fmtDate } from '@/lib/format'

export default async function AdminEnquiries({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('enquiries')
  const supabase = await createClient()
  const { data } = await supabase.from('enquiries').select('*').order('created_at', { ascending: false }).limit(200)
  const wa = (phone: string) => `https://wa.me/91${phone.replace(/\D/g, '').slice(-10)}`

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Client enquiries</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <div className="table-wrap"><table>
        <thead><tr><th>Client</th><th>Requirement</th><th>Received</th><th>Status</th><th>Update</th></tr></thead>
        <tbody>
          {(data ?? []).map((e: any) => (
            <tr key={e.id}>
              <td>
                <strong>{e.name}</strong>
                {e.company && <><br /><span className="muted small">{e.company}</span></>}
                <br /><a href={`tel:${e.phone}`}>{e.phone}</a> · <a href={wa(e.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                {e.email && <><br /><a href={`mailto:${e.email}`} className="small">{e.email}</a></>}
              </td>
              <td>
                <strong>{e.service}</strong>
                {(e.budget || e.timeline) && <><br /><span className="muted small">{[e.budget && `Budget: ${e.budget}`, e.timeline && `Time: ${e.timeline}`].filter(Boolean).join(' · ')}</span></>}
                <br /><span className="small">{e.message}</span>
              </td>
              <td>{fmtDate(e.created_at)}</td>
              <td><StatusBadge status={e.status} /></td>
              <td>
                <form action={updateEnquiry} className="inline-form">
                  <input type="hidden" name="id" value={e.id} />
                  <select name="status" defaultValue={e.status} aria-label="Status">
                    <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                  </select>
                  <input type="text" name="notes" placeholder="Internal note" defaultValue={e.admin_notes ?? ''} maxLength={300} aria-label="Note" />
                  <button className="btn btn-secondary btn-sm" type="submit">Save</button>
                </form>
              </td>
            </tr>
          ))}
          {!data?.length && <tr><td colSpan={5} className="muted">No enquiries yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  )
}