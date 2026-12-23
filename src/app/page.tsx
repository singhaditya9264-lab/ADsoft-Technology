import Link from 'next/link'
import Image from 'next/image'
import JsonLd from '@/components/JsonLd'
import { buildMetadata, organizationLd } from '@/lib/seo'
import { SERVICES, SITE, fullAddress } from '@/lib/site'

export const metadata = buildMetadata({
  title: { absolute: `${SITE.name} — IT Services, Internship & Training in Lucknow` },
  description: `${SITE.name}, Gomti Nagar, Lucknow: software development, web and app services, and fee-based internship and training programs with verifiable certificates.`,
  path: '/',
})

const WHY = [
  { t: 'Verifiable certificates', d: 'Every certificate has a unique ID and a QR code that anyone can check on this website.' },
  { t: 'Clear process', d: 'Apply online, then track your application, payment and certificate status from your dashboard.' },
  { t: 'Simple process', d: 'Apply online with your resume and our team gets in touch with the next steps.' },
    { t: 'Local team in Lucknow', d: 'Reach us by call, WhatsApp or email, or visit us in Gomti Nagar.' },
]

export default function HomePage() {
  const localBusiness = {
    ...organizationLd,
    '@type': ['Organization', 'LocalBusiness'],
    address: organizationLd.address,
    areaServed: 'Lucknow, Uttar Pradesh, India',
  }
  return (
    <>
      <JsonLd data={localBusiness} />

               <section className="hero hero-bg">
        <Image
          src="/office.png"
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className="hero-bg-img"
        />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="container hero-content">
          <h1>{SITE.name}</h1>
          <p className="tag">{SITE.tagline}</p>
          <p>
            We build software and websites for businesses, and run internship and training programs that help students
            learn by doing.
          </p>
          <div className="hero-actions">
            <Link href="/career" className="btn btn-primary">View careers</Link>
            <Link href="/contact" className="btn btn-outline">Contact us</Link>
          </div>
        </div>
        <div className="hero-bar" aria-hidden="true" />
      </section>
      <section className="section">
        <div className="container split">
          <div>
            <h2>About ADSoft Technology</h2>
            <p>
              ADSoft Technology Pvt. Ltd. is an IT company based in {SITE.address.street}, {SITE.address.city}. We design,
              build and support software, and we train students through structured internship programs.
            </p>
            <Link href="/about" className="btn btn-outline">Read more about us</Link>
          </div>
          <div className="card card-accent">
            <h3>Visit or call us</h3>
            <p className="muted">{fullAddress}</p>
            <p>
              <a href={`tel:+91${SITE.phone}`}>{SITE.phone}</a> · <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </p>
          </div>
        </div>
      </section>

      <section className="section section-soft" aria-labelledby="services">
        <div className="container">
          <div className="section-head">
            <h2 id="services">Our services</h2>
            <p className="muted">What we can build or teach for you.</p>
          </div>
          <div className="grid grid-3">
            {SERVICES.map((s) => (
              <article className="card" key={s.title}>
                <h3>{s.title}</h3>
                <p className="muted">{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

           <section className="section" aria-labelledby="career">
        <div className="container split">
          <div>
            <h2 id="career">Career, internship and training</h2>
            <p>
              Our programs are fee-based and open to students who want practical experience. Program details, duration and
              fees are listed on the Career page. No stipend is paid for these programs.
            </p>
            <p>
              Apply online with your resume, and our team will contact you with the next steps. Eligible students receive a
              certificate that can be verified online.
            </p>
            <div className="hero-actions">
              <Link href="/career" className="btn btn-secondary">See programs</Link>
              <Link href="/career/apply" className="btn btn-primary">Apply now</Link>
            </div>
          </div>
          <div className="card">
            <h3>How it works</h3>
            <ol className="list-clean">
              <li>Choose a program on the Career page.</li>
              <li>Fill the application form and upload your resume.</li>
              <li>Our team contacts you with fee and payment details.</li>
              <li>Complete the program.</li>
              <li>Eligible students get a certificate that can be verified online.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="section section-soft" aria-labelledby="why">
        <div className="container">
          <div className="section-head">
            <h2 id="why">Why choose us</h2>
          </div>
          <div className="grid grid-2">
            {WHY.map((w) => (
              <article className="card" key={w.t}>
                <h3>{w.t}</h3>
                <p className="muted">{w.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="placement">
        <div className="container split">
          <div>
            <h2 id="placement">Placement</h2>
            <p>
              We list only genuine, verified placement records, and student names appear only with their permission.
            </p>
            <Link href="/placement" className="btn btn-outline">View placement records</Link>
          </div>
        </div>
      </section>

      <section className="section cta-band">
        <div className="container">
          <h2>Ready to start?</h2>
          <p className="muted">Apply for a program or talk to our team first.</p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <Link href="/career/apply" className="btn btn-primary">Apply now</Link>
            <a href={`https://wa.me/${SITE.whatsapp}`} className="btn btn-outline" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          </div>
        </div>
      </section>
    </>
  )
}
