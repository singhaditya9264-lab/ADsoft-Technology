import Link from 'next/link'
import Flash from '@/components/Flash'
import { registerAction } from '@/actions/auth'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({ title: 'Register', description: 'Create your ADSoft Technology student account.', path: '/register', noindex: true })

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams
  return (
    <div className="container">
      <div className="auth-wrap">
        <h1>Create student account</h1>
        <Flash error={sp.error} />
        <form action={registerAction} className="form">
          <div className="field">
            <label htmlFor="full_name">Full name</label>
            <input id="full_name" name="full_name" type="text" required minLength={2} maxLength={100} autoComplete="name" />
          </div>
          <div className="field">
            <label htmlFor="father_name">Father&apos;s name</label>
            <input id="father_name" name="father_name" type="text" required minLength={2} maxLength={100} />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required maxLength={254} autoComplete="email" />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone / WhatsApp number</label>
            <input id="phone" name="phone" type="tel" required maxLength={15} autoComplete="tel" />
          </div>
          <div className="field">
            <label htmlFor="password">Password (at least 8 characters)</label>
            <input id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
          </div>
          <p className="muted small">
            By creating an account you agree that ADSoft Technology may store your name, father&apos;s name, email, phone and
            college details and contact you about its programs and offers. You can ask us to remove your details at any time.
          </p>
          <button className="btn btn-primary" type="submit">Create account</button>
        </form>
        <p className="muted" style={{ marginTop: '1rem' }}>
          Already registered? <Link href="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}
