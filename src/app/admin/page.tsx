import Link from 'next/link'
import Flash from '@/components/Flash'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams
  const admin = await requireAdmin()
  const supabase = await createClient()
  const count = async (table: string, status: string, perm: string) =>
    admin.can(perm) ? (await supabase.from(table).select('id', { count: 'exact', head: true }).eq('status', status)).count ?? 0 : null

  const [pay, app, req] = await Promise.all([
    count('payments', 'pending', 'payments'),
    count('applications', 'submitted', 'applications'),
    count('certificate_requests', 'pending', 'certificates'),
  ])
  const cards: [string, number | null, string][] = [
    ['Payments to verify', pay, '/admin/payments'],
    ['New applications', app, '/admin/applications'],
    ['Pending certificate requests', req, '/admin/certificates'],
  ]
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Admin overview</h1>
      <Flash error={sp.error} />
      <div className="kpis">
        {cards.filter(([, n]) => n !== null).map(([t, n, href]) => (
          <Link key={t} href={href} className="kpi"><b>{n}</b>{t}</Link>
        ))}
      </div>
    </div>
  )
}
