import Flash from '@/components/Flash'
import { submitApplication } from '@/actions/apply'
import { createClient } from '@/lib/supabase/server'
import { buildMetadata } from '@/lib/seo'
import { fmtMoney } from '@/lib/format'

export const dynamic = 'force-dynamic'
export const metadata = buildMetadata({
  title: 'Apply for a program',
  description: 'Apply for an internship or training program at ADSoft Technology and upload your resume.',
  path: '/career/apply',
})

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string; course?: string }> }) {
  const sp = await searchParams
  const supabase = await createClient()
  const { data: courses } = await supabase.from('courses').select('id, title, duration, fee').eq('is_active', true).order('created_at')

  return (
    <div className="container section">
      <div className="section-head">
        <h1>Apply for a program</h1>
        <p className="muted">Fill in your details and upload your resume. Our team will contact you.</p>
      </div>
      <Flash error={sp.error} msg={sp.msg} />
      {!courses?.length ? (
        <div className="alert alert-info">No programs are open right now. Please check back soon or contact us.</div>
      ) : (
        <form action={submitApplication} className="form form-wide">
          <div className="field">
            <label htmlFor="course_id">Program</label>
            <select id="course_id" name="course_id" required defaultValue={sp.course ?? ''}>
              <option value="" disabled>Select a program</option>
              {courses.map((c: { id: string; title: string; duration: string | null; fee: number | null }) => (
                <option key={c.id} value={c.id}>{c.title} — {c.duration || 'duration TBA'} — {fmtMoney(c.fee)}</option>
              ))}
            </select>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="full_name">Full name</label><input id="full_name" name="full_name" type="text" required minLength={2} maxLength={100} autoComplete="name" /></div>
            <div className="field"><label htmlFor="father_name">Father&apos;s name</label><input id="father_name" name="father_name" type="text" required minLength={2} maxLength={100} /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required maxLength={254} autoComplete="email" /></div>
            <div className="field"><label htmlFor="phone">Phone / WhatsApp number</label><input id="phone" name="phone" type="tel" required maxLength={15} autoComplete="tel" /></div>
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
          <div className="field">
            <label htmlFor="resume">Resume (PDF, DOC or DOCX, up to 4 MB)</label>
            <input id="resume" name="resume" type="file" required accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
          </div>
          <div className="field"><label htmlFor="message">Anything else we should know (optional)</label><textarea id="message" name="message" maxLength={500} /></div>
          {/* Spam trap: hidden from people, bots tend to fill it */}
          <div aria-hidden="true" style={{ position: 'absolute', left: -9999, height: 0, overflow: 'hidden' }}>
            <label htmlFor="company_website">Leave this empty</label>
            <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <p className="muted small">
            This is a fee-based program paid for by the student. No stipend is provided. By applying you agree that ADSoft
            Technology may store your details and resume and contact you about this and other programs. You can ask us to
            remove your details at any time.
          </p>
          <button className="btn btn-primary" type="submit">Submit application</button>
        </form>
      )}
    </div>
  )
}