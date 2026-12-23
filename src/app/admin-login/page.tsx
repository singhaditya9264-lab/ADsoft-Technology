import { redirect } from 'next/navigation'
import Flash from '@/components/Flash'
import { loginAction } from '@/actions/auth'
import { getSession } from '@/lib/auth'
import { buildMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export const metadata = buildMetadata({ title: 'Admin login', description: 'Administrator login.', path: '/admin-login', noindex: true })

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await getSession()
  if (session?.profile.role === 'admin') redirect('/admin')
  const sp = await searchParams
  return (
    <div className="container">
      <div className="auth-wrap">
        <h1>Admin login</h1>
        <Flash error={sp.error} />
        <form action={loginAction} className="form">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" maxLength={254} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" maxLength={72} />
          </div>
          <button className="btn btn-primary" type="submit">Log in</button>
        </form>
      </div>
    </div>
  )
}