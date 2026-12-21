import JsonLd from '@/components/JsonLd'
import { createClient } from '@/lib/supabase/server'
import { breadcrumbLd, buildMetadata } from '@/lib/seo'
import { SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'
export const metadata = buildMetadata({
  title: 'Placement',
  description: `Verified placement records of ${SITE.name} students.`,
  path: '/placement',
})

type Placement = { id: string; student_name: string | null; company: string; details: string | null }

export default async function PlacementPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('placements')
    .select('id, student_name, company, details')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
  const rows = (data ?? []) as Placement[]

  return (
    <div className="container section">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Placement', path: '/placement' }])} />
      <div className="section-head">
        <h1>Placement</h1>
        <p className="muted">Only genuine, verified placements are listed here. Student names are shown only with permission.</p>
      </div>
      {rows.length === 0 ? (
        <div className="alert alert-info">Verified placement records will be published here.</div>
      ) : (
        <>
          <div className="card" style={{ maxWidth: 260, marginBottom: '1.5rem' }}>
            <div className="stat">{rows.length}</div>
            <p className="muted" style={{ margin: 0 }}>verified {rows.length === 1 ? 'placement' : 'placements'}</p>
          </div>
          <div className="grid grid-3">
            {rows.map((p) => (
              <article className="card" key={p.id}>
                <h3>{p.company}</h3>
                {p.student_name && <p><strong>{p.student_name}</strong></p>}
                {p.details && <p className="muted">{p.details}</p>}
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
