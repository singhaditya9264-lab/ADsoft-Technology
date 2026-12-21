import Link from 'next/link'
import { redirect } from 'next/navigation'
import Flash from '@/components/Flash'
import { loginAction } from '@/actions/auth'
import { getSession } from '@/lib/auth'
import { buildMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export const metadata = buildMetadata({ title: 'Login', description: 'Log in to your ADSoft Technology student account.', path: '/login', noindex: true })

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const session = await getSession()
  if (session) redirect(session.profile.role === 'admin' ? '/admin' : '/dashboard')
  const sp = await searchParams
  return (
    <div className="container">
      <div className="auth-wrap">
        <h1>Login</h1>
        <Flash error={sp.error} msg={sp.msg} />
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
        <p className="muted" style={{ marginTop: '1rem' }}>
          New here? <Link href="/register">Create a student account</Link>
        </p>
      </div>
    </div>
  )
}
