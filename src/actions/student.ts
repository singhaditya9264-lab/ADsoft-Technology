'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { fail, ok } from '@/lib/flash'
import { detectFileType, MAX_UPLOAD_BYTES } from '@/lib/file-check'
import { syncStudentContact } from '@/lib/mongo'
import { applicationSchema, certRequestSchema, paymentSchema } from '@/lib/validations'

export async function createApplication(formData: FormData) {
  const { user } = await requireUser()
  const parsed = applicationSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail('/dashboard/apply', parsed.error.issues[0].message)

  const supabase = await createClient()
  const { data: course } = await supabase.from('courses').select('id').eq('id', parsed.data.course_id).eq('is_active', true).maybeSingle()
  if (!course) fail('/dashboard/apply', 'That program is not available.')

  const { data: existing } = await supabase
    .from('applications')
    .select('id')
    .eq('student_id', user.id)
    .eq('course_id', parsed.data.course_id)
    .in('status', ['submitted', 'under_review', 'approved'])
    .limit(1)
  if (existing && existing.length > 0) fail('/dashboard', 'You have already applied for this program.')

  const { error } = await supabase.from('applications').insert({ ...parsed.data, student_id: user.id })
  if (error) fail('/dashboard/apply', 'Could not submit your application. Please try again.')
  const { data: prof } = await supabase.from('profiles').select('full_name, phone, father_name').eq('id', user.id).single()
  if (prof) {
    await syncStudentContact({
      supabase_user_id: user.id,
      name: prof.full_name,
      father_name: prof.father_name,
      email: user.email,
      phone: prof.phone,
      college: parsed.data.college,
    })
  }
  revalidatePath('/dashboard')
  ok('/dashboard', 'Application submitted. Next, pay the program fee and upload the payment details.')
}

export async function createCertificateRequest(formData: FormData) {
  const { user } = await requireUser()
  const parsed = certRequestSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail('/dashboard/certificates', 'Choose a program and request type.')

  const supabase = await createClient()
  const { data: course } = await supabase.from('courses').select('id').eq('id', parsed.data.course_id).maybeSingle()
  if (!course) fail('/dashboard/certificates', 'That program is not available.')

  const { data: open } = await supabase
    .from('certificate_requests')
    .select('id')
    .eq('student_id', user.id)
    .eq('course_id', parsed.data.course_id)
    .in('status', ['pending', 'approved'])
    .limit(1)
  if (open && open.length > 0) fail('/dashboard/certificates', 'You already have an open request for this program.')

  const { error } = await supabase.from('certificate_requests').insert({ ...parsed.data, student_id: user.id })
  if (error) fail('/dashboard/certificates', 'Could not submit your request. Please try again.')
  revalidatePath('/dashboard')
  ok('/dashboard/payment', 'Request submitted. Now pay by UPI and upload the payment details below.')
}

export async function submitPayment(formData: FormData) {
  const { user } = await requireUser()
  const parsed = paymentSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail('/dashboard/payment', parsed.error.issues[0].message)

  const file = formData.get('screenshot')
  if (!(file instanceof File) || file.size === 0) fail('/dashboard/payment', 'Upload your payment screenshot.')
  if (file.size > MAX_UPLOAD_BYTES) fail('/dashboard/payment', 'Screenshot must be 4 MB or smaller.')
  const buffer = new Uint8Array(await file.arrayBuffer())
  const type = detectFileType(buffer)
  if (!type) fail('/dashboard/payment', 'Screenshot must be a JPG, PNG, WebP or PDF file.')

  const [kind, refId] = parsed.data.ref.split(/:(.+)/)
  const supabase = await createClient()
  const table = kind === 'app' ? 'applications' : 'certificate_requests'
  const { data: owned } = await supabase.from(table).select('id').eq('id', refId).eq('student_id', user.id).maybeSingle()
  if (!owned) fail('/dashboard/payment', 'Choose a valid application or request.')

  const path = `${user.id}/${crypto.randomUUID()}.${type.ext}`
  const { error: upErr } = await supabase.storage.from('payment-screenshots').upload(path, buffer, { contentType: type.mime, upsert: false })
  if (upErr) fail('/dashboard/payment', 'Could not upload the screenshot. Please try again.')

  const { error } = await supabase.from('payments').insert({
    student_id: user.id,
    application_id: kind === 'app' ? refId : null,
    cert_request_id: kind === 'req' ? refId : null,
    amount: parsed.data.amount,
    txn_id: parsed.data.txn_id,
    payment_date: parsed.data.payment_date,
    screenshot_path: path,
  })
  if (error) {
    await supabase.storage.from('payment-screenshots').remove([path])
    fail('/dashboard/payment', 'Could not save your payment details. Please try again.')
  }
  revalidatePath('/dashboard')
  ok('/dashboard', 'Payment details submitted. Our team will verify them. Status: Pending.')
}
