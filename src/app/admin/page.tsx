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

  const [apps, enq] = await Promise.all([count('applications', 'submitted', 'applications'), count('enquiries', 'new', 'enquiries')])
  const cards: [string, number | null, string][] = [
    ['New applications', apps, '/admin/applications'],
    ['New enquiries', enq, '/admin/enquiries'],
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