import Link from 'next/link'
import { logoutAction } from '@/actions/auth'
import { requireAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Admin', robots: { index: false, follow: false } }

const LINKS: [string, string, string | null][] = [
  ['/admin', 'Overview', null],
  ['/admin/students', 'Students', 'students'],
  ['/admin/applications', 'Applications', 'applications'],
  ['/admin/courses', 'Courses & fees', 'courses'],
  ['/admin/payments', 'Payments', 'payments'],
  ['/admin/certificates', 'Certificates', 'certificates'],
  ['/admin/eligibility', 'Eligibility rules', 'eligibility'],
  ['/admin/placements', 'Placements', 'placements'],
  ['/admin/content', 'Website content', 'content'],
  ['/admin/activity', 'Activity log', 'activity'],
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()
  return (
    <div className="container dash">
      <aside className="side">
        <div className="who">Admin: {admin.profile.full_name}</div>
        <nav aria-label="Admin">
          {LINKS.filter(([, , p]) => !p || admin.can(p)).map(([href, text]) => (
            <Link key={href} href={href}>{text}</Link>
          ))}
          <Link href="/dashboard">Student view</Link>
        </nav>
        <form action={logoutAction}>
          <button type="submit">Log out</button>
        </form>
      </aside>
      <div>{children}</div>
    </div>
  )
}
