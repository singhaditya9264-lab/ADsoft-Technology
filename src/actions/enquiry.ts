'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { fail, ok } from '@/lib/flash'
import { enquirySchema } from '@/lib/validations'

const PATH = '/contact#enquiry'
const THANKS = 'Thank you! We have received your requirement and will contact you soon.'

export async function submitEnquiry(formData: FormData) {
  // Spam trap: real visitors never see or fill this hidden field.
  if (formData.get('company_website')) ok(PATH, THANKS)

  const parsed = enquirySchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail(PATH, parsed.error.issues[0].message)

  const db = createAdminClient()
  const { data: recent } = await db
    .from('enquiries')
    .select('id')
    .eq('phone', parsed.data.phone)
    .gte('created_at', new Date(Date.now() - 10 * 60 * 1000).toISOString())
    .limit(1)
  if (recent && recent.length > 0) ok(PATH, THANKS) // already received a moment ago

  const { error } = await db.from('enquiries').insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    company: parsed.data.company || null,
    service: parsed.data.service,
    budget: parsed.data.budget || null,
    timeline: parsed.data.timeline || null,
    message: parsed.data.message,
  })
  if (error) fail(PATH, 'Could not send your requirement. Please try again or call us.')
  ok(PATH, THANKS)
}