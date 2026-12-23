'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { fail, ok } from '@/lib/flash'
import { publicApplicationSchema } from '@/lib/validations'
import { detectResume, MAX_UPLOAD_BYTES } from '@/lib/file-check'
import { uploadPrivateFile } from '@/lib/cloudinary'
import { syncApplicant } from '@/lib/mongo'

const PATH = '/career/apply'

export async function submitApplication(formData: FormData) {
  // Spam trap: real visitors never see or fill this hidden field.
  if (formData.get('company_website')) ok(PATH, 'Thank you! Your application has been received.')

  const parsed = publicApplicationSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail(PATH, parsed.error.issues[0].message)

  const file = formData.get('resume')
  if (!(file instanceof File) || file.size === 0) fail(PATH, 'Please upload your resume.')
  if (file.size > MAX_UPLOAD_BYTES) fail(PATH, 'Resume must be 4 MB or smaller.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  const type = detectResume(bytes, file.name)
  if (!type) fail(PATH, 'Resume must be a PDF, DOC or DOCX file.')

  const db = createAdminClient()
  const { data: course } = await db.from('courses').select('id, title').eq('id', parsed.data.course_id).eq('is_active', true).maybeSingle()
  if (!course) fail(PATH, 'That program is not available.')

  const { data: recent } = await db
    .from('applications')
    .select('id')
    .eq('course_id', course.id)
    .ilike('email', parsed.data.email)
    .gte('created_at', new Date(Date.now() - 24 * 3600 * 1000).toISOString())
    .limit(1)
  if (recent && recent.length > 0) fail(PATH, 'You have already applied for this program. Our team will contact you soon.')

  let resumeId: string
  try {
    resumeId = await uploadPrivateFile(bytes, { folder: 'resumes', ext: type.ext })
  } catch {
    fail(PATH, 'Could not upload your resume. Please try again in a moment.')
  }

  const { error } = await db.from('applications').insert({
    ...parsed.data,
    resume_public_id: resumeId,
    resume_filename: file.name.slice(0, 120),
  })
  if (error) fail(PATH, 'Could not submit your application. Please try again.')

  await syncApplicant({
    email: parsed.data.email,
    name: parsed.data.full_name,
    father_name: parsed.data.father_name,
    phone: parsed.data.phone,
    college: parsed.data.college,
    city: parsed.data.city,
    qualification: parsed.data.qualification,
    program: course.title,
  })
  ok(PATH, 'Thank you! Your application has been received. Our team will contact you soon.')
}