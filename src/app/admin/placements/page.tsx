import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { addPlacement, deletePlacement, togglePlacement } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export default async function AdminPlacements({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('placements')
  const supabase = await createClient()
  const { data } = await supabase.from('placements').select('*').order('created_at', { ascending: false })
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Placement records</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <p className="muted">Add only genuine placements that you have verified. The public count on the Placement page is the number of published records.</p>
      <section className="card">
        <h2>Add a placement</h2>
        <form action={addPlacement} className="form form-wide">
          <div className="row">
            <div className="field"><label htmlFor="company">Company name</label><input id="company" name="company" type="text" required maxLength={120} /></div>
            <div className="field"><label htmlFor="student_name">Student name (optional)</label><input id="student_name" name="student_name" type="text" maxLength={100} /></div>
          </div>
          <div className="field"><label htmlFor="details">Placement details (role, package, date...)</label><textarea id="details" name="details" maxLength={600} /></div>
          <label className="check"><input type="checkbox" name="consent" /> The student has given permission to show their name publicly</label>
          <label className="check"><input type="checkbox" name="verified" /> I have verified this placement and want to publish it now</label>
          <button className="btn btn-primary" type="submit">Save placement</button>
        </form>
      </section>
      <div className="table-wrap"><table>
        <thead><tr><th>Company</th><th>Student</th><th>Details</th><th>Public</th><th>Actions</th></tr></thead>
        <tbody>
          {(data ?? []).map((p: any) => (
            <tr key={p.id}>
              <td>{p.company}</td><td>{p.student_name ?? '—'}</td><td>{p.details ?? '—'}</td>
              <td><StatusBadge status={p.is_published ? 'valid' : 'pending'} /></td>
              <td>
                <div className="inline-form">
                  <form action={togglePlacement}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="publish" value={p.is_published ? '0' : '1'} /><button className="btn btn-outline btn-sm" type="submit">{p.is_published ? 'Hide' : 'Publish'}</button></form>
                  <form action={deletePlacement}><input type="hidden" name="id" value={p.id} /><button className="btn btn-danger btn-sm" type="submit">Delete</button></form>
                </div>
              </td>
            </tr>
          ))}
          {!data?.length && <tr><td colSpan={5} className="muted">No placement records yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  )
}
