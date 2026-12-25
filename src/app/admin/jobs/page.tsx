import Flash from '@/components/Flash'
import { deleteJob, saveJob } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { JOB_TYPES } from '@/lib/site'

export default async function AdminJobs({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('jobs')
  const supabase = await createClient()
  const { data } = await supabase.from('jobs').select('*').order('created_at', { ascending: false })
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Job openings</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <section className="card">
        <h2>Add a job</h2>
        <form action={saveJob} className="form form-wide">
          <div className="row">
            <div className="field"><label htmlFor="n-title">Job title</label><input id="n-title" name="title" type="text" required maxLength={120} /></div>
            <div className="field">
              <label htmlFor="n-type">Job type</label>
              <select id="n-type" name="job_type" defaultValue="Full-time">{JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
            </div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="n-loc">Location (e.g. Lucknow, Remote)</label><input id="n-loc" name="location" type="text" maxLength={100} /></div>
            <div className="field"><label htmlFor="n-exp">Experience required (e.g. Fresher, 1-2 years)</label><input id="n-exp" name="experience" type="text" maxLength={60} /></div>
          </div>
          <div className="field"><label htmlFor="n-desc">Description (responsibilities, skills)</label><textarea id="n-desc" name="description" maxLength={3000} style={{ minHeight: 140 }} /></div>
          <label className="check"><input type="checkbox" name="is_active" /> Show on the Career page and accept applications</label>
          <button className="btn btn-primary" type="submit">Add job</button>
        </form>
      </section>
      <section className="stack">
        <h2>Existing jobs</h2>
        {(data ?? []).map((j: any) => (
          <div className="card" key={j.id}>
            <form action={saveJob} className="form form-wide">
              <input type="hidden" name="id" value={j.id} />
              <div className="row">
                <div className="field"><label>Job title</label><input name="title" type="text" defaultValue={j.title} required maxLength={120} /></div>
                <div className="field">
                  <label>Job type</label>
                  <select name="job_type" defaultValue={j.job_type}>{JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
                </div>
              </div>
              <div className="row">
                <div className="field"><label>Location</label><input name="location" type="text" defaultValue={j.location ?? ''} maxLength={100} /></div>
                <div className="field"><label>Experience required</label><input name="experience" type="text" defaultValue={j.experience ?? ''} maxLength={60} /></div>
              </div>
              <div className="field"><label>Description</label><textarea name="description" defaultValue={j.description ?? ''} maxLength={3000} style={{ minHeight: 140 }} /></div>
              <label className="check"><input type="checkbox" name="is_active" defaultChecked={j.is_active} /> Active (visible and accepting applications)</label>
              <div className="inline-form"><button className="btn btn-secondary btn-sm" type="submit">Save changes</button></div>
            </form>
            <form action={deleteJob} style={{ marginTop: '.5rem' }}>
              <input type="hidden" name="id" value={j.id} />
              <button className="btn btn-danger btn-sm" type="submit">Delete job</button>
            </form>
          </div>
        ))}
        {!data?.length && <p className="muted">No jobs yet. Add your first opening above.</p>}
      </section>
    </div>
  )
}