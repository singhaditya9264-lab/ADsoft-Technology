import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { updateApplication } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { fmtDate } from '@/lib/format'

export default async function AdminApplications({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('applications')
  const supabase = await createClient()
  const { data } = await supabase
    .from('applications')
    .select('*, profiles!student_id(full_name, phone), courses(title)')
    .order('created_at', { ascending: false })
    .limit(200)
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Internship applications</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <div className="table-wrap"><table>
        <thead><tr><th>Student</th><th>Program</th><th>Education</th><th>Applied</th><th>Status</th><th>Update</th></tr></thead>
        <tbody>
          {(data ?? []).map((a: any) => (
            <tr key={a.id}>
              <td><strong>{a.profiles?.full_name}</strong><br /><span className="muted small">{a.profiles?.phone}</span></td>
              <td>{a.courses?.title}</td>
              <td>{a.college}<br /><span className="muted small">{a.qualification}{a.branch ? `, ${a.branch}` : ''} · Year {a.year} · {a.city}</span>{a.message && <><br /><span className="small">“{a.message}”</span></>}</td>
              <td>{fmtDate(a.created_at)}</td>
              <td><StatusBadge status={a.status} /></td>
              <td>
                <form action={updateApplication} className="inline-form">
                  <input type="hidden" name="id" value={a.id} />
                  <select name="status" defaultValue={a.status} aria-label="Status">
                    <option value="submitted">Submitted</option><option value="under_review">Under review</option>
                    <option value="approved">Approved</option><option value="rejected">Rejected</option>
                  </select>
                  <input type="text" name="notes" placeholder="Note to student" defaultValue={a.admin_notes ?? ''} maxLength={300} aria-label="Note" />
                  <button className="btn btn-secondary btn-sm" type="submit">Save</button>
                </form>
              </td>
            </tr>
          ))}
          {!data?.length && <tr><td colSpan={6} className="muted">No applications yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  )
}
