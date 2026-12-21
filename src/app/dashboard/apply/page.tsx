import Flash from '@/components/Flash'
import { createApplication } from '@/actions/student'
import { requireUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { fmtMoney } from '@/lib/format'

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ error?: string; course?: string }> }) {
  const sp = await searchParams
  await requireUser()
  const supabase = await createClient()
  const { data: courses } = await supabase.from('courses').select('id, title, duration, fee').eq('is_active', true).order('created_at')

  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Apply for an internship</h1>
      <Flash error={sp.error} />
      {!courses?.length ? (
        <div className="alert alert-info">No programs are open right now. Please check back soon.</div>
      ) : (
        <form action={createApplication} className="form form-wide">
          <div className="field">
            <label htmlFor="course_id">Program</label>
            <select id="course_id" name="course_id" required defaultValue={sp.course ?? ''}>
              <option value="" disabled>Select a program</option>
              {courses.map((c: any) => (
                <option key={c.id} value={c.id}>{c.title} — {c.duration || 'duration TBA'} — {fmtMoney(c.fee)}</option>
              ))}
            </select>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="college">College / institute</label><input id="college" name="college" type="text" required maxLength={150} /></div>
            <div className="field"><label htmlFor="qualification">Qualification (e.g. B.Tech, BCA)</label><input id="qualification" name="qualification" type="text" required maxLength={100} /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="branch">Branch / stream</label><input id="branch" name="branch" type="text" maxLength={100} /></div>
            <div className="field"><label htmlFor="year">Current year</label><input id="year" name="year" type="text" required maxLength={30} /></div>
          </div>
          <div className="field"><label htmlFor="city">City</label><input id="city" name="city" type="text" required maxLength={80} /></div>
          <div className="field"><label htmlFor="message">Anything else we should know (optional)</label><textarea id="message" name="message" maxLength={500} /></div>
          <p className="muted small">This is a fee-based program paid for by the student. No stipend is provided.</p>
          <button className="btn btn-primary" type="submit">Submit application</button>
        </form>
      )}
    </div>
  )
}
