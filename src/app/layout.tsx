import type { Metadata, Viewport } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — IT Services, Internship & Training in Lucknow`, template: `%s | ${SITE.shortName}` },
  description: `${SITE.name} is an IT company in Gomti Nagar, Lucknow offering software development, internships and training. ${SITE.tagline}`,
  applicationName: SITE.shortName,
  openGraph: { siteName: SITE.name, locale: 'en_IN', type: 'website' },
}

export const viewport: Viewport = { themeColor: '#0b3a94', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
