import JsonLd from '@/components/JsonLd'
import { breadcrumbLd, buildMetadata } from '@/lib/seo'
import { SITE, fullAddress } from '@/lib/site'

export const metadata = buildMetadata({
  title: 'Contact Us',
  description: `Contact ${SITE.name} in Gomti Nagar, Lucknow by phone, WhatsApp or email.`,
  path: '/contact',
})

export default function ContactPage() {
  return (
    <div className="container section">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact Us', path: '/contact' }])} />
      <div className="section-head">
        <h1>Contact us</h1>
        <p className="muted">We reply to calls, WhatsApp messages and emails.</p>
      </div>
      <div className="grid grid-2">
        <section className="card card-accent">
          <h2>Call or WhatsApp</h2>
          <p>
            <a href={`tel:+91${SITE.phone}`}>{SITE.phone}</a>
          </p>
          <a className="btn btn-primary" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">
            Message on WhatsApp
          </a>
        </section>
        <section className="card card-accent">
          <h2>Email</h2>
          <p>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
        </section>
        <section className="card">
          <h2>Address</h2>
          <address style={{ fontStyle: 'normal' }}>{fullAddress}</address>
        </section>
        <section className="card">
          <h2>Follow us</h2>
          <p>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">Instagram: @adsoftofficial</a>
          </p>
          <p>
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn: adsoft-technology</a>
          </p>
        </section>
      </div>
    </div>
  )
}
