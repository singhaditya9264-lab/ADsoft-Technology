import Image from 'next/image'
import Link from 'next/link'
import { NAV } from '@/lib/site'

export default function Header() {
  return (
    <header className="header">
      <div className="container header-in">
        <Link href="/" className="brand" aria-label="ADSoft Technology Pvt. Ltd. home">
          <Image src="/logo.png" alt="ADSoft Technology Pvt. Ltd. logo" width={96} height={64} priority />
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-cta">
          <Link href="/login" className="btn btn-ghost">Login</Link>
          <Link href="/register" className="btn btn-primary">Register</Link>
        </div>
        <details className="mobile-menu">
          <summary aria-label="Open menu">Menu</summary>
          <div className="mobile-panel">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </div>
        </details>
      </div>
    </header>
  )
}
