import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import { fmtDate } from '@/lib/format'

export default async function StudentsPage() {
  await requireAdmin('students')
  const db = createAdminClient()
  const [{ data: profiles }, { data: users }] = await Promise.all([
    db.from('profiles').select('id, full_name, father_name, phone, marketing_consent, role, created_at').eq('role', 'student').order('created_at', { ascending: false }),
    db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ])
  const email = new Map((users?.users ?? []).map((u) => [u.id, u.email]))
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Students ({profiles?.length ?? 0})</h1>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Father&apos;s name</th><th>Email</th><th>Phone</th><th>Marketing consent</th><th>Joined</th></tr></thead>
        <tbody>
          {(profiles ?? []).map((p: any) => (
            <tr key={p.id}><td>{p.full_name}</td><td>{p.father_name ?? '—'}</td><td>{email.get(p.id) ?? '—'}</td><td>{p.phone ?? '—'}</td><td>{p.marketing_consent ? 'Yes' : 'No'}</td><td>{fmtDate(p.created_at)}</td></tr>
          ))}
          {!profiles?.length && <tr><td colSpan={6} className="muted">No students yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  )
}
