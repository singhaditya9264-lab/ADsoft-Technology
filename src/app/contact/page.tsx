import Flash from '@/components/Flash'
import JsonLd from '@/components/JsonLd'
import { submitEnquiry } from '@/actions/enquiry'
import { breadcrumbLd, buildMetadata } from '@/lib/seo'
import { BUDGETS, ENQUIRY_SERVICES, SITE, TIMELINES, fullAddress } from '@/lib/site'

export const metadata = buildMetadata({
  title: 'Contact Us',
  description: `Contact ${SITE.name} in Gomti Nagar, Lucknow, or send your project requirement for web, software, mobile app and design services.`,
  path: '/contact',
})

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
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

      <section className="section" id="enquiry" aria-labelledby="enquiry-title" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <h2 id="enquiry-title">Need a service? Tell us your requirement</h2>
          <p className="muted">Share a few details and our team will get back to you.</p>
        </div>
        <Flash error={sp.error} msg={sp.msg} />
        <form action={submitEnquiry} className="form form-wide">
          <div className="row">
            <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" type="text" required minLength={2} maxLength={100} autoComplete="name" /></div>
            <div className="field"><label htmlFor="phone">Contact number</label><input id="phone" name="phone" type="tel" required maxLength={15} autoComplete="tel" /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="email">Email (optional)</label><input id="email" name="email" type="email" maxLength={254} autoComplete="email" /></div>
            <div className="field"><label htmlFor="company">Company / organisation (optional)</label><input id="company" name="company" type="text" maxLength={120} autoComplete="organization" /></div>
          </div>
          <div className="field">
            <label htmlFor="service">Required service</label>
            <select id="service" name="service" required defaultValue="">
              <option value="" disabled>Select a service</option>
              {ENQUIRY_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="budget">Budget (optional)</label>
              <select id="budget" name="budget" defaultValue="">
                <option value="">Prefer not to say</option>
                {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="timeline">When do you need it? (optional)</label>
              <select id="timeline" name="timeline" defaultValue="">
                <option value="">Not decided</option>
                {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="field"><label htmlFor="message">Project details</label><textarea id="message" name="message" required minLength={10} maxLength={1000} placeholder="What do you want us to build or help with?" /></div>
          {/* Spam trap: hidden from people, bots tend to fill it */}
          <div aria-hidden="true" style={{ position: 'absolute', left: -9999, height: 0, overflow: 'hidden' }}>
            <label htmlFor="company_website">Leave this empty</label>
            <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <p className="muted small">We will use these details only to contact you about your requirement.</p>
          <button className="btn btn-primary" type="submit">Send requirement</button>
        </form>
      </section>
    </div>
  )
}