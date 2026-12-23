import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = buildMetadata({
  title: "About Us",
  description: `${SITE.name} was founded in 2023 by Er Aditya Singh. A team of around 50 has delivered 70+ projects from Gomti Nagar, Lucknow.`,
  path: "/about",
});

const STATS = [
  { value: "2023", label: "Founded" },
  { value: "~50", label: "Team members" },
  { value: "70+", label: "Projects delivered" },
  { value: "20+", label: "MNC contracts" },
];

// const PROJECTS = ['ADsoft Technology pvt. ltd.','Prosperai Realtors', 'ORUVYA', 'CrackInterview', 'TrueSphere']

export default function AboutPage() {
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    foundingDate: "2023",
    numberOfEmployees: { "@type": "QuantitativeValue", value: 50 },
    founder: {
      "@type": "Person",
      name: "Er Aditya Singh",
      jobTitle: "Founder and CEO",
    },
  };

  return (
    <div className="container section">
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />
      <JsonLd data={orgLd} />

      <div className="section-head">
        <h1>About us</h1>
        <p className="muted">{SITE.tagline}</p>
      </div>

      <section className="stack" aria-labelledby="story">
        <div className="card card-accent">
          <h2 id="story">Our story</h2>
          <p>
            {SITE.name} started its journey in 2023, working directly with
            clients on the ground. Over time, that hands-on experience grew into
            a team of around 50 people who have delivered more than 70 projects.
          </p>
          <p>
            This website is our next step. It brings our services, internship
            and training programs, and certificate verification online, so
            students and clients can reach us from anywhere.
          </p>
        </div>

        <div className="kpis" aria-label="Company at a glance">
          {STATS.map((s) => (
            <div className="kpi" key={s.label}>
              <b>{s.value}</b>
              {s.label}
            </div>
          ))}
        </div>
      </section>

      <section
        className="section"
        aria-labelledby="founder"
        style={{ paddingBottom: 0 }}
      >
        <div className="card" style={{ display: "grid", gap: "1.25rem" }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <div
              aria-hidden="true"
              style={{
                width: 88,
                height: 88,
                borderRadius: "50%",
                background: "var(--blue-700)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: "1.8rem",
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              AS
            </div>
            <div>
              <h2 id="founder" style={{ marginBottom: ".1rem" }}>
                Er Aditya Singh
              </h2>
              <p className="muted" style={{ margin: 0 }}>
                Founder &amp; CEO
              </p>
            </div>
          </div>
          <p>
            Er Aditya Singh founded {SITE.shortName} in 2023 with a clear aim:
            to build dependable software for businesses and to give students a
            practical path into the IT industry. Under his leadership, the
            company has grown from a small on-ground operation into a team of
            around 50, delivering 70+ projects.
          </p>
          <p>
            He leads from the front, trusts his team with real responsibility,
            and keeps quality and honest work at the centre of everything ADSoft
            does.
          </p>
        </div>
      </section>

      <section
        className="section"
        aria-labelledby="work"
        style={{ paddingBottom: 0 }}
      >
        <div className="section-head">
          <h2 id="work">Our work</h2>
          <p className="muted">
            We have delivered 70+ projects and have signed contracts with 20+
            multinational companies.At Adsoft, we design and engineer fast,
            scalable web applications built around modern business goals.
            Powered by technologies like Next.js, React, Node.js, Express,
            MongoDB, and TypeScript, our work combines clean architecture with
            responsive, aesthetic user interfaces. From full-stack platforms and
            real-time web tools to custom client showcases, every project we
            ship is focused on speed, reliability, and maintainability. We
            handle the complete development lifecycle—from initial backend
            design and API integration to polished, production-ready deployment.
            Explore our featured work below to see how Adsoft turns ambitious
            ideas into high-performing digital products.
          </p>
        </div>
        {/* <div className="grid grid-3">
          {PROJECTS.map((p) => (
            <article className="card card-accent" key={p}>
              <h3 style={{ margin: 0 }}>{p}</h3>
            </article>
          ))}
        </div> */}
      </section>

      <section
        className="section"
        aria-labelledby="what"
        style={{ paddingBottom: 0 }}
      >
        <div className="grid grid-2">
          <div className="card">
            <h2 id="what">What we do</h2>
            <ul className="list-clean">
              <li>Web and software development</li>
              <li>Mobile app development</li>
              <li>UI/UX design</li>
              <li>Internship and training programs</li>
            </ul>
          </div>
          <div className="card">
            <h2>Innovate. Build. Grow.</h2>
            <p>
              We help our clients and students grow with technology: build
              things that work, and learn by doing real tasks.
            </p>
          </div>
          <div className="card">
            <h2>Careers at ADSoft</h2>
            <p>
              Fresher salaries for full-time roles at ADSoft start from ₹20,000
              per month.
            </p>
            <p className="muted small">
              This is about our own employees. Our internship and training
              programs are separate, fee-based, and carry no stipend.
            </p>
          </div>
          <div className="card">
            <h2>Talk to us</h2>
            <p>
              Have a project in mind or questions about our programs?{" "}
              <Link href="/contact">Contact our team</Link>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
