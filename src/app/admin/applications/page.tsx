import Link from 'next/link'
import Flash from '@/components/Flash'
import StatusBadge from '@/components/StatusBadge'
import { updateApplication } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { privateDownloadUrl } from '@/lib/cloudinary'
import { fmtDate } from '@/lib/format'

export default async function AdminApplications({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('applications')
  const supabase = await createClient()
  const { data } = await supabase
    .from('applications')
    .select('*, courses(title)')
    .order('created_at', { ascending: false })
    .limit(200)

  // Resumes are private. A short-lived link is made only for verified admins (checked above).
  const rows = await Promise.all(
    (data ?? []).map(async (a: any) => ({
      ...a,
      resumeUrl: a.resume_public_id ? await privateDownloadUrl(a.resume_public_id).catch(() => null) : null,
    })),
  )

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Career applications</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <p className="muted">Resume links expire after 5 minutes. Reload the page for a fresh link.</p>
      <div className="table-wrap"><table>
        <thead><tr><th>Applicant</th><th>Program</th><th>Education</th><th>Resume</th><th>Applied</th><th>Status</th><th>Update</th></tr></thead>
        <tbody>
          {rows.map((a: any) => (
            <tr key={a.id}>
              <td>
                <strong>{a.full_name}</strong>
                <br /><span className="muted small">Father: {a.father_name}</span>
                <br /><span className="small">{a.phone}</span>
                <br /><span className="small">{a.email}</span>
              </td>
              <td>{a.courses?.title}</td>
              <td>{a.college}<br /><span className="muted small">{a.qualification}{a.branch ? `, ${a.branch}` : ''} · Year {a.year} · {a.city}</span>{a.message && <><br /><span className="small">“{a.message}”</span></>}</td>
              <td>{a.resumeUrl ? <a href={a.resumeUrl} target="_blank" rel="noopener noreferrer">Download</a> : '—'}</td>
              <td>{fmtDate(a.created_at)}</td>
              <td><StatusBadge status={a.status} /></td>
              <td>
                <form action={updateApplication} className="inline-form">
                  <input type="hidden" name="id" value={a.id} />
                  <select name="status" defaultValue={a.status} aria-label="Status">
                    <option value="submitted">Submitted</option><option value="under_review">Under review</option>
                    <option value="approved">Approved</option><option value="rejected">Rejected</option>
                  </select>
                  <input type="text" name="notes" placeholder="Internal note" defaultValue={a.admin_notes ?? ''} maxLength={300} aria-label="Note" />
                  <button className="btn btn-secondary btn-sm" type="submit">Save</button>
                </form>
                                {a.status === 'approved' && (
                  <p style={{ margin: '.4rem 0 0' }}>
                    <Link href={`/admin/certificates?app=${a.id}`} className="btn btn-outline btn-sm">Create certificate</Link>
                  </p>
                )}
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={7} className="muted">No applications yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  )
}