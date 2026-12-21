import Link from 'next/link'
import { logoutAction } from '@/actions/auth'
import { requireUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Student dashboard', robots: { index: false, follow: false } }

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser()
  return (
    <div className="container dash">
      <aside className="side">
        <div className="who">{profile.full_name}</div>
        <nav aria-label="Dashboard">
          <Link href="/dashboard">Overview</Link>
          <Link href="/dashboard/apply">Apply for internship</Link>
          <Link href="/dashboard/payment">Submit payment</Link>
          <Link href="/dashboard/certificates">Certificates</Link>
          {profile.role === 'admin' && <Link href="/admin">Admin panel</Link>}
        </nav>
        <form action={logoutAction}>
          <button type="submit">Log out</button>
        </form>
      </aside>
      <div>{children}</div>
    </div>
  )
}
