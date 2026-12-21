import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { breadcrumbLd, buildMetadata } from '@/lib/seo'
import { SITE } from '@/lib/site'

export const metadata = buildMetadata({
  title: 'About Us',
  description: `Learn about ${SITE.name}, an IT company in Gomti Nagar, Lucknow building software and training students.`,
  path: '/about',
})

export default function AboutPage() {
  return (
    <div className="container section">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }])} />
      <div className="section-head">
        <h1>About us</h1>
        <p className="muted">{SITE.tagline}</p>
      </div>
      <div className="grid grid-2">
        <section className="card">
          <h2>Who we are</h2>
          <p>
            {SITE.name} is an IT company based in {SITE.address.street}, {SITE.address.city}. We build websites and
            software, and we train students through internship programs.
          </p>
        </section>
        <section className="card">
          <h2>What we do</h2>
          <ul className="list-clean">
            <li>Web and software development</li>
            <li>Mobile app development</li>
            <li>UI/UX design</li>
            <li>Internship and training programs</li>
          </ul>
        </section>
        <section className="card">
          <h2>Innovate. Build. Grow.</h2>
          <p>
            We aim to help our clients and students grow with technology: build things that work, and learn by doing
            real tasks.
          </p>
        </section>
        <section className="card">
          <h2>Talk to us</h2>
          <p>
            Questions about services or programs? <Link href="/contact">Contact our team</Link>.
          </p>
        </section>
      </div>
    </div>
  )
}
