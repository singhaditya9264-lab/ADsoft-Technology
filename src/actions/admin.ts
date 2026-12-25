'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { logActivity } from '@/lib/activity'
import { fail, ok } from '@/lib/flash'
import { createClient } from '@/lib/supabase/server'
import { adminSchemas, ids, jobSchema, updateEnquirySchema, updateJobApplicationSchema } from '@/lib/validations'

const raw = (fd: FormData) => Object.fromEntries(fd)
const on = (fd: FormData, k: string) => fd.get(k) === 'on'

// ---------- Jobs ----------
export async function saveJob(fd: FormData) {
  const admin = await requireAdmin('jobs')
  const p = jobSchema.safeParse(raw(fd))
  if (!p.success) fail('/admin/jobs', p.error.issues[0].message)
  const { id, ...fields } = p.data
  const row = {
    ...fields,
    location: fields.location || null,
    experience: fields.experience || null,
    description: fields.description || null,
    is_active: on(fd, 'is_active'),
  }
  const supabase = await createClient()
  const { data, error } = id
    ? await supabase.from('jobs').update(row).eq('id', id).select('id').single()
    : await supabase.from('jobs').insert(row).select('id').single()
  if (error) fail('/admin/jobs', 'Could not save the job.')
  await logActivity(admin.user.id, id ? 'job_updated' : 'job_created', 'job', data.id)
  revalidatePath('/admin/jobs')
  revalidatePath('/career')
  ok('/admin/jobs', 'Job saved.')
}

export async function deleteJob(fd: FormData) {
  const admin = await requireAdmin('jobs')
  const id = ids.uuid.safeParse(fd.get('id'))
  if (!id.success) fail('/admin/jobs', 'Invalid request.')
  const supabase = await createClient()
  const { error } = await supabase.from('jobs').delete().eq('id', id.data)
  if (error) fail('/admin/jobs', 'This job has applications. Mark it inactive instead of deleting it.')
  await logActivity(admin.user.id, 'job_deleted', 'job', id.data)
  revalidatePath('/admin/jobs')
  revalidatePath('/career')
  ok('/admin/jobs', 'Job deleted.')
}

export async function updateJobApplication(fd: FormData) {
  const admin = await requireAdmin('jobs')
  const p = updateJobApplicationSchema.safeParse(raw(fd))
  if (!p.success) fail('/admin/job-applications', 'Invalid request.')
  const supabase = await createClient()
  const { error } = await supabase.from('job_applications').update({ status: p.data.status, admin_notes: p.data.notes || null }).eq('id', p.data.id)
  if (error) fail('/admin/job-applications', 'Could not update the application.')
  await logActivity(admin.user.id, 'job_application_updated', 'job_application', p.data.id, { status: p.data.status })
  revalidatePath('/admin/job-applications')
  ok('/admin/job-applications', 'Application updated.')
}

// ---------- Enquiries ----------
export async function updateEnquiry(fd: FormData) {
  const admin = await requireAdmin('enquiries')
  const p = updateEnquirySchema.safeParse(raw(fd))
  if (!p.success) fail('/admin/enquiries', 'Invalid request.')
  const supabase = await createClient()
  const { error } = await supabase.from('enquiries').update({ status: p.data.status, admin_notes: p.data.notes || null }).eq('id', p.data.id)
  if (error) fail('/admin/enquiries', 'Could not update the enquiry.')
  await logActivity(admin.user.id, 'enquiry_updated', 'enquiry', p.data.id, { status: p.data.status })
  revalidatePath('/admin/enquiries')
  ok('/admin/enquiries', 'Enquiry updated.')
}

// ---------- Internship programs (stored in the "courses" table) ----------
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
  if (error) fail('/admin/courses', 'Could not save the program.')
  await logActivity(admin.user.id, id ? 'course_updated' : 'course_created', 'course', data.id)
  revalidatePath('/admin/courses')
  revalidatePath('/career')
  ok('/admin/courses', 'Program saved.')
}

export async function deleteCourse(fd: FormData) {
  const admin = await requireAdmin('courses')
  const id = ids.uuid.safeParse(fd.get('id'))
  if (!id.success) fail('/admin/courses', 'Invalid request.')
  const supabase = await createClient()
  const { error } = await supabase.from('courses').delete().eq('id', id.data)
  if (error) fail('/admin/courses', 'This program is in use. Mark it inactive instead of deleting it.')
  await logActivity(admin.user.id, 'course_deleted', 'course', id.data)
  revalidatePath('/admin/courses')
  revalidatePath('/career')
  ok('/admin/courses', 'Program deleted.')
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