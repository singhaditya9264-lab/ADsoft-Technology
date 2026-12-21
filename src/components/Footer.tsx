import Link from 'next/link'
import { NAV, SITE, fullAddress } from '@/lib/site'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h2>{SITE.name}</h2>
          <p>{SITE.tagline}</p>
        </div>
        <div>
          <h3>Pages</h3>
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Contact</h3>
          <address>
            <p>{fullAddress}</p>
            <p>
              <a href={`tel:+91${SITE.phone}`}>{SITE.phone}</a> (Call / WhatsApp)
            </p>
            <p>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </p>
          </address>
          <p className="social">
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
      </div>
    </footer>
  )
}
