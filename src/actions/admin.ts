'use server'

import { randomBytes } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { logActivity } from '@/lib/activity'
import { fail, ok } from '@/lib/flash'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { adminSchemas, ids } from '@/lib/validations'

const raw = (fd: FormData) => Object.fromEntries(fd)
const on = (fd: FormData, k: string) => fd.get(k) === 'on'

// ---------- Payments ----------
export async function reviewPayment(fd: FormData) {
  const admin = await requireAdmin('payments')
  const p = adminSchemas.reviewPayment.safeParse(raw(fd))
  if (!p.success) fail('/admin/payments', 'Invalid request.')
  const supabase = await createClient()
  const { error } = await supabase
    .from('payments')
    .update({ status: p.data.decision, admin_notes: p.data.notes || null, verified_by: admin.user.id, verified_at: new Date().toISOString() })
    .eq('id', p.data.id)
  if (error) fail('/admin/payments', 'Could not update the payment.')
  await logActivity(admin.user.id, `payment_${p.data.decision}`, 'payment', p.data.id)
  revalidatePath('/admin/payments')
  ok('/admin/payments', `Payment ${p.data.decision}.`)
}

// ---------- Applications ----------
export async function updateApplication(fd: FormData) {
  const admin = await requireAdmin('applications')
  const p = adminSchemas.updateApplication.safeParse(raw(fd))
  if (!p.success) fail('/admin/applications', 'Invalid request.')
  const supabase = await createClient()
  const { error } = await supabase.from('applications').update({ status: p.data.status, admin_notes: p.data.notes || null }).eq('id', p.data.id)
  if (error) fail('/admin/applications', 'Could not update the application.')
  await logActivity(admin.user.id, 'application_updated', 'application', p.data.id, { status: p.data.status })
  revalidatePath('/admin/applications')
  ok('/admin/applications', 'Application updated.')
}

// ---------- Courses ----------
export async function saveCourse(fd: FormData) {
  const admin = await requireAdmin('courses')
  const p = adminSchemas.course.safeParse(raw(fd))
  if (!p.success) fail('/admin/courses', p.error.issues[0].message)
  const { id, ...fields } = p.data
  const row = { ...fields, description: fields.description || null, duration: fields.duration || null, is_active: on(fd, 'is_active') }
  const supabase = await createClient()
  const { data, error } = id
    ? await supabase.from('courses').update(row).eq('id', id).select('id').single()
    : await supabase.from('courses').insert(row).select('id').single()
  if (error) fail('/admin/courses', 'Could not save the course.')
  await logActivity(admin.user.id, id ? 'course_updated' : 'course_created', 'course', data.id)
  revalidatePath('/admin/courses')
  revalidatePath('/internship')
  ok('/admin/courses', 'Course saved.')
}

export async function deleteCourse(fd: FormData) {
  const admin = await requireAdmin('courses')
  const id = ids.uuid.safeParse(fd.get('id'))
  if (!id.success) fail('/admin/courses', 'Invalid request.')
  const supabase = await createClient()
  const { error } = await supabase.from('courses').delete().eq('id', id.data)
  if (error) fail('/admin/courses', 'This course is in use. Mark it inactive instead of deleting it.')
  await logActivity(admin.user.id, 'course_deleted', 'course', id.data)
  revalidatePath('/admin/courses')
  ok('/admin/courses', 'Course deleted.')
}

// ---------- Certificate requests ----------
export async function reviewRequest(fd: FormData) {
  const admin = await requireAdmin('certificates')
  const p = adminSchemas.reviewRequest.safeParse(raw(fd))
  if (!p.success) fail('/admin/certificates', 'Invalid request.')

  const db = createAdminClient()
  const { data: req } = await db.from('certificate_requests').select('id, type').eq('id', p.data.id).single()
  if (!req) fail('/admin/certificates', 'Request not found.')

  if (p.data.decision === 'approved') {
    if (!on(fd, 'eligibility_checked')) fail('/admin/certificates', 'Confirm that you have checked eligibility before approving.')
    if (req.type === 'instant') {
      const { count } = await db
        .from('payments')
        .select('id', { count: 'exact', head: true })
        .eq('cert_request_id', req.id)
        .eq('status', 'approved')
      if (!count) fail('/admin/certificates', 'Instant requests need an approved payment before they can be approved.')
    }
  }
  const supabase = await createClient()
  const { error } = await supabase.from('certificate_requests').update({ status: p.data.decision, admin_notes: p.data.notes || null }).eq('id', p.data.id)
  if (error) fail('/admin/certificates', 'Could not update the request.')
  await logActivity(admin.user.id, `cert_request_${p.data.decision}`, 'certificate_request', p.data.id)
  revalidatePath('/admin/certificates')
  ok('/admin/certificates', `Request ${p.data.decision}.`)
}

const newCertId = () => `ADS-${new Date().getFullYear()}-${randomBytes(5).toString('hex').toUpperCase().slice(0, 8)}`

export async function generateCertificate(fd: FormData) {
  const admin = await requireAdmin('certificates')
  const p = adminSchemas.generate.safeParse(raw(fd))
  if (!p.success) fail('/admin/certificates', p.error.issues[0].message)

  const db = createAdminClient()
  const { data: req } = await db.from('certificate_requests').select('id, student_id, status').eq('id', p.data.request_id).single()
  if (!req || req.status !== 'approved') fail('/admin/certificates', 'Only approved requests can get a certificate.')
  const { data: existing } = await db.from('certificates').select('id').eq('request_id', req.id).maybeSingle()
  if (existing) fail('/admin/certificates', 'A certificate was already generated for this request.')

  const supabase = await createClient()
  let error: unknown = null
  let created: { id: string } | null = null
  for (let i = 0; i < 3 && !created; i++) {
    const res = await supabase
      .from('certificates')
      .insert({
        certificate_id: newCertId(),
        student_id: req.student_id,
        request_id: req.id,
        student_name: p.data.student_name,
        internship_title: p.data.internship_title,
        duration: p.data.duration,
        issue_date: p.data.issue_date,
        created_by: admin.user.id,
      })
      .select('id')
      .single()
    error = res.error
    created = res.data
  }
  if (!created) fail('/admin/certificates', 'Could not generate the certificate.')
  await logActivity(admin.user.id, 'certificate_generated', 'certificate', created.id)
  revalidatePath('/admin/certificates')
  ok('/admin/certificates', 'Certificate generated. You can download it below.')
}

export async function revokeCertificate(fd: FormData) {
  const admin = await requireAdmin('certificates')
  const p = adminSchemas.revoke.safeParse(raw(fd))
  if (!p.success) fail('/admin/certificates', p.error.issues[0].message)
  const supabase = await createClient()
  const { error } = await supabase
    .from('certificates')
    .update({ status: 'revoked', revoked_reason: p.data.reason, revoked_at: new Date().toISOString() })
    .eq('id', p.data.id)
  if (error) fail('/admin/certificates', 'Could not revoke the certificate.')
  await logActivity(admin.user.id, 'certificate_revoked', 'certificate', p.data.id, { reason: p.data.reason })
  revalidatePath('/admin/certificates')
  ok('/admin/certificates', 'Certificate revoked. Verification now shows it as invalid.')
}

// ---------- Eligibility rules ----------
export async function saveRule(fd: FormData) {
  const admin = await requireAdmin('eligibility')
  const p = adminSchemas.rule.safeParse(raw(fd))
  if (!p.success) fail('/admin/eligibility', p.error.issues[0].message)
  const { id, ...fields } = p.data
  const row = { ...fields, is_active: on(fd, 'is_active') }
  const supabase = await createClient()
  const { error } = id ? await supabase.from('eligibility_rules').update(row).eq('id', id) : await supabase.from('eligibility_rules').insert(row)
  if (error) fail('/admin/eligibility', 'Could not save the rule.')
  await logActivity(admin.user.id, id ? 'rule_updated' : 'rule_created', 'eligibility_rule', id ?? null)
  revalidatePath('/admin/eligibility')
  revalidatePath('/internship')
  ok('/admin/eligibility', 'Rule saved.')
}

export async function deleteRule(fd: FormData) {
  const admin = await requireAdmin('eligibility')
  const id = ids.uuid.safeParse(fd.get('id'))
  if (!id.success) fail('/admin/eligibility', 'Invalid request.')
  const supabase = await createClient()
  await supabase.from('eligibility_rules').delete().eq('id', id.data)
  await logActivity(admin.user.id, 'rule_deleted', 'eligibility_rule', id.data)
  revalidatePath('/admin/eligibility')
  ok('/admin/eligibility', 'Rule deleted.')
}

// ---------- Placements ----------
export async function addPlacement(fd: FormData) {
  const admin = await requireAdmin('placements')
  const p = adminSchemas.placement.safeParse(raw(fd))
  if (!p.success) fail('/admin/placements', p.error.issues[0].message)
  if (p.data.student_name && !on(fd, 'consent')) fail('/admin/placements', 'A student name can only be added with the student’s permission. Tick the consent box or leave the name empty.')
  const publish = on(fd, 'verified')
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('placements')
    .insert({
      student_name: p.data.student_name || null,
      company: p.data.company,
      details: p.data.details || null,
      consent_given: !!p.data.student_name,
      is_published: publish,
    })
    .select('id')
    .single()
  if (error) fail('/admin/placements', 'Could not save the placement.')
  await logActivity(admin.user.id, 'placement_added', 'placement', data.id, { published: publish })
  revalidatePath('/admin/placements')
  revalidatePath('/placement')
  ok('/admin/placements', publish ? 'Placement added and published.' : 'Placement saved as draft (not public).')
}

export async function togglePlacement(fd: FormData) {
  const admin = await requireAdmin('placements')
  const id = ids.uuid.safeParse(fd.get('id'))
  if (!id.success) fail('/admin/placements', 'Invalid request.')
  const publish = fd.get('publish') === '1'
  const supabase = await createClient()
  await supabase.from('placements').update({ is_published: publish }).eq('id', id.data)
  await logActivity(admin.user.id, publish ? 'placement_published' : 'placement_unpublished', 'placement', id.data)
  revalidatePath('/admin/placements')
  revalidatePath('/placement')
  ok('/admin/placements', publish ? 'Placement published.' : 'Placement hidden.')
}

export async function deletePlacement(fd: FormData) {
  const admin = await requireAdmin('placements')
  const id = ids.uuid.safeParse(fd.get('id'))
  if (!id.success) fail('/admin/placements', 'Invalid request.')
  const supabase = await createClient()
  await supabase.from('placements').delete().eq('id', id.data)
  await logActivity(admin.user.id, 'placement_deleted', 'placement', id.data)
  revalidatePath('/admin/placements')
  revalidatePath('/placement')
  ok('/admin/placements', 'Placement deleted.')
}

// ---------- Website content ----------
export async function saveContent(fd: FormData) {
  const admin = await requireAdmin('content')
  const p = adminSchemas.content.safeParse(raw(fd))
  if (!p.success) fail('/admin/content', p.error.issues[0].message)
  const supabase = await createClient()
  const { error } = await supabase.from('site_content').upsert([
    { key: 'upi_id', value: p.data.upi_id },
    { key: 'upi_qr_url', value: p.data.upi_qr_url },
  ])
  if (error) fail('/admin/content', 'Could not save.')
  await logActivity(admin.user.id, 'content_updated', 'site_content')
  revalidatePath('/admin/content')
  ok('/admin/content', 'Saved.')
}
