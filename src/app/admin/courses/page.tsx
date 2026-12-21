import Flash from '@/components/Flash'
import { deleteCourse, saveCourse } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export default async function AdminCourses({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('courses')
  const supabase = await createClient()
  const { data } = await supabase.from('courses').select('*').order('created_at')
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Courses and fees</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <section className="card">
        <h2>Add a course</h2>
        <form action={saveCourse} className="form form-wide">
          <div className="row">
            <div className="field"><label htmlFor="n-title">Title</label><input id="n-title" name="title" type="text" required maxLength={120} /></div>
            <div className="field"><label htmlFor="n-dur">Duration (e.g. 1 month)</label><input id="n-dur" name="duration" type="text" maxLength={60} /></div>
          </div>
          <div className="field"><label htmlFor="n-fee">Fee (₹, leave empty if not decided)</label><input id="n-fee" name="fee" type="number" min="0" step="0.01" /></div>
          <div className="field"><label htmlFor="n-desc">Description</label><textarea id="n-desc" name="description" maxLength={1000} /></div>
          <label className="check"><input type="checkbox" name="is_active" /> Show on the website and allow applications</label>
          <button className="btn btn-primary" type="submit">Add course</button>
        </form>
      </section>
      <section className="stack">
        <h2>Existing courses</h2>
        {(data ?? []).map((c: any) => (
          <div className="card" key={c.id}>
            <form action={saveCourse} className="form form-wide">
              <input type="hidden" name="id" value={c.id} />
              <div className="row">
                <div className="field"><label>Title</label><input name="title" type="text" defaultValue={c.title} required maxLength={120} /></div>
                <div className="field"><label>Duration</label><input name="duration" type="text" defaultValue={c.duration ?? ''} maxLength={60} /></div>
              </div>
              <div className="field"><label>Fee (₹)</label><input name="fee" type="number" min="0" step="0.01" defaultValue={c.fee ?? ''} /></div>
              <div className="field"><label>Description</label><textarea name="description" defaultValue={c.description ?? ''} maxLength={1000} /></div>
              <label className="check"><input type="checkbox" name="is_active" defaultChecked={c.is_active} /> Active (visible and open for applications)</label>
              <div className="inline-form"><button className="btn btn-secondary btn-sm" type="submit">Save changes</button></div>
            </form>
            <form action={deleteCourse} style={{ marginTop: '.5rem' }}>
              <input type="hidden" name="id" value={c.id} />
              <button className="btn btn-danger btn-sm" type="submit">Delete course</button>
            </form>
          </div>
        ))}
        {!data?.length && <p className="muted">No courses yet. Add your first course above.</p>}
      </section>
    </div>
  )
}
