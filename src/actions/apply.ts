'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { fail, ok } from '@/lib/flash'
import { jobApplicationSchema } from '@/lib/validations'
import { detectResume, MAX_UPLOAD_BYTES } from '@/lib/file-check'
import { uploadPrivateFile } from '@/lib/cloudinary'

const THANKS = 'Thank you! Your application has been received. Our team will contact you if your profile matches.'

export async function submitJobApplication(formData: FormData) {
  const jobId = String(formData.get('job_id') ?? '')
  const path = /^[0-9a-f-]{36}$/i.test(jobId) ? `/career/apply?job=${jobId}` : '/career'

  // Spam trap: real visitors never see or fill this hidden field.
  if (formData.get('company_website')) ok(path, THANKS)

  const parsed = jobApplicationSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail(path, parsed.error.issues[0].message)

  const file = formData.get('resume')
  if (!(file instanceof File) || file.size === 0) fail(path, 'Please upload your resume.')
  if (file.size > MAX_UPLOAD_BYTES) fail(path, 'Resume must be 4 MB or smaller.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  const type = detectResume(bytes, file.name)
  if (!type) fail(path, 'Resume must be a PDF, DOC or DOCX file.')

  const db = createAdminClient()
  const { data: job } = await db.from('jobs').select('id').eq('id', parsed.data.job_id).eq('is_active', true).maybeSingle()
  if (!job) fail('/career', 'This opening is no longer available.')

  const { data: recent } = await db
    .from('job_applications')
    .select('id')
    .eq('job_id', job.id)
    .ilike('email', parsed.data.email)
    .gte('created_at', new Date(Date.now() - 24 * 3600 * 1000).toISOString())
    .limit(1)
  if (recent && recent.length > 0) ok(path, THANKS) // already received

  let resumeId: string
  try {
    resumeId = await uploadPrivateFile(bytes, { folder: 'resumes', ext: type.ext })
  } catch (e) {
    console.error('Resume upload failed', e)
    fail(path, 'Could not upload your resume. Please try again in a moment.')
  }

  const { error } = await db.from('job_applications').insert({
    ...parsed.data,
    current_salary: parsed.data.current_salary || null,
    expected_salary: parsed.data.expected_salary || null,
    message: parsed.data.message || null,
    resume_public_id: resumeId,
    resume_filename: file.name.slice(0, 120),
  })
  if (error) fail(path, 'Could not submit your application. Please try again.')
  ok(path, THANKS)
}