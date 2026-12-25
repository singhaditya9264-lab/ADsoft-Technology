import Link from 'next/link'
import { logoutAction } from '@/actions/auth'
import { requireAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Admin', robots: { index: false, follow: false } }

const LINKS: [string, string, string | null][] = [
  ['/admin', 'Overview', null],
  ['/admin/job-applications', 'Job applications', 'jobs'],
  ['/admin/jobs', 'Jobs', 'jobs'],
  ['/admin/enquiries', 'Enquiries', 'enquiries'],
  ['/admin/courses', 'Internship programs', 'courses'],
  ['/admin/placements', 'Placements', 'placements'],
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
        </nav>
        <form action={logoutAction}>
          <button type="submit">Log out</button>
        </form>
      </aside>
      <div>{children}</div>
    </div>
  )
}