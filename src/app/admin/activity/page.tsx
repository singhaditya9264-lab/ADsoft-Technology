import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { label } from '@/lib/format'

export default async function AdminActivity() {
  await requireAdmin('activity')
  const supabase = await createClient()
  const { data } = await supabase.from('activity_logs').select('*, profiles!actor_id(full_name)').order('created_at', { ascending: false }).limit(200)
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Activity and certificate history</h1>
      <div className="table-wrap"><table>
        <thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Item</th></tr></thead>
        <tbody>
          {(data ?? []).map((a: any) => (
            <tr key={a.id}>
              <td>{new Date(a.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
              <td>{a.profiles?.full_name ?? '—'}</td>
              <td>{label(a.action)}</td>
              <td className="muted small">{a.entity}{a.entity_id ? ` · ${a.entity_id.slice(0, 8)}` : ''}</td>
            </tr>
          ))}
          {!data?.length && <tr><td colSpan={4} className="muted">No activity yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  )
}
