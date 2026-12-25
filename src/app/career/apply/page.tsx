import Link from 'next/link'
import Flash from '@/components/Flash'
import { submitJobApplication } from '@/actions/apply'
import { createClient } from '@/lib/supabase/server'
import { buildMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export const metadata = buildMetadata({
  title: 'Apply for a job',
  description: 'Apply for a job opening at ADSoft Technology and upload your resume.',
  path: '/career/apply',
  noindex: true,
})

export default async function JobApplyPage({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string; job?: string }> }) {
  const sp = await searchParams
  const supabase = await createClient()
  const validId = sp.job && /^[0-9a-f-]{36}$/i.test(sp.job)
  const { data: job } = validId
    ? await supabase.from('jobs').select('id, title, location, job_type').eq('id', sp.job!).eq('is_active', true).maybeSingle()
    : { data: null }

  return (
    <div className="container section">
      {sp.msg ? (
        <>
          <div className="section-head"><h1>Application received</h1></div>
          <Flash msg={sp.msg} />
          <Link href="/career" className="btn btn-outline">Back to Career</Link>
        </>
      ) : !job ? (
        <>
          <div className="section-head"><h1>Apply for a job</h1></div>
          <Flash error={sp.error} />
          <div className="alert alert-info">This opening is not available. Please choose one from the Career page.</div>
          <Link href="/career" className="btn btn-outline">View openings</Link>
        </>
      ) : (
        <>
          <div className="section-head">
            <h1>Apply: {job.title}</h1>
            <p className="muted">{[job.job_type, job.location].filter(Boolean).join(' · ')}</p>
          </div>
          <Flash error={sp.error} />
          <form action={submitJobApplication} className="form form-wide">
            <input type="hidden" name="job_id" value={job.id} />
            <div className="row">
              <div className="field"><label htmlFor="full_name">Full name</label><input id="full_name" name="full_name" type="text" required minLength={2} maxLength={100} autoComplete="name" /></div>
              <div className="field"><label htmlFor="city">City</label><input id="city" name="city" type="text" required maxLength={80} /></div>
            </div>
            <div className="row">
              <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required maxLength={254} autoComplete="email" /></div>
              <div className="field"><label htmlFor="phone">Phone / WhatsApp number</label><input id="phone" name="phone" type="tel" required maxLength={15} autoComplete="tel" /></div>
            </div>
            <div className="field"><label htmlFor="experience">Total experience (e.g. Fresher, 2 years)</label><input id="experience" name="experience" type="text" required maxLength={60} /></div>
            <div className="row">
              <div className="field"><label htmlFor="current_salary">Current salary (optional)</label><input id="current_salary" name="current_salary" type="text" maxLength={40} placeholder="e.g. 3 LPA" /></div>
              <div className="field"><label htmlFor="expected_salary">Expected salary (optional)</label><input id="expected_salary" name="expected_salary" type="text" maxLength={40} placeholder="e.g. 4 LPA" /></div>
            </div>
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
              By applying you agree that ADSoft Technology may store your details and resume for hiring purposes and contact
              you about this and other openings. You can ask us to remove your details at any time.
            </p>
            <button className="btn btn-primary" type="submit">Submit application</button>
          </form>
        </>
      )}
    </div>
  )
}