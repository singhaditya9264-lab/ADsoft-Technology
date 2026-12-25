import { z } from 'zod'
import { BUDGETS, ENQUIRY_SERVICES, JOB_TYPES, TIMELINES } from '@/lib/site'
const uuid = z.string().uuid()
const phone = z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid phone number.')
const email = z.string().trim().toLowerCase().email('Enter a valid email address.').max(254)
const text = (min: number, max: number, label: string) =>
  z.string().trim().min(min, `${label} is required.`).max(max, `${label} is too long.`)
const optionalText = (max: number) => z.string().trim().max(max).optional().default('')

export const registerSchema = z.object({
  full_name: text(2, 100, 'Full name'),
  father_name: text(2, 100, 'Father’s name'),
  email,
  phone,
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72, 'Password is too long.'),
})

export const loginSchema = z.object({ email, password: z.string().min(1).max(72) })

export const applicationSchema = z.object({
  course_id: uuid,
  college: text(2, 150, 'College / institute'),
  qualification: text(2, 100, 'Qualification'),
  branch: optionalText(100),
  year: text(1, 30, 'Year'),
  city: text(2, 80, 'City'),
  message: optionalText(500),
})

export const certRequestSchema = z.object({
  type: z.enum(['regular', 'instant']),
  course_id: uuid,
})

export const paymentSchema = z.object({
  ref: z.string().regex(/^(app|req):[0-9a-fA-F-]{36}$/, 'Choose what this payment is for.'),
  amount: z.coerce.number().positive('Enter the amount you paid.').max(1_000_000),
  txn_id: z
    .string()
    .trim()
    .min(6, 'Transaction ID is too short.')
    .max(40, 'Transaction ID is too long.')
    .regex(/^[A-Za-z0-9_\-]+$/, 'Transaction ID can only contain letters, numbers, - and _.'),
  payment_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Select the payment date.')
    .refine((v) => !isNaN(Date.parse(v)) && new Date(v) <= new Date(), 'Payment date cannot be in the future.'),
})

export const ids = { uuid }
export const adminSchemas = {
  reviewPayment: z.object({ id: uuid, decision: z.enum(['approved', 'rejected']), notes: optionalText(300) }),
  updateApplication: z.object({
    id: uuid,
    status: z.enum(['submitted', 'under_review', 'approved', 'rejected']),
    notes: optionalText(300),
  }),
  course: z.object({
    id: uuid.optional(),
    title: text(2, 120, 'Title'),
    description: optionalText(1000),
    duration: optionalText(60),
    fee: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? Number(v) : null))
      .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 10_000_000), 'Enter a valid fee.'),
  }),
  reviewRequest: z.object({ id: uuid, decision: z.enum(['approved', 'rejected']), notes: optionalText(300) }),
  generate: z.object({
    request_id: uuid,
    student_name: text(2, 100, 'Student name'),
    internship_title: text(2, 150, 'Internship title'),
    duration: text(1, 60, 'Duration'),
    issue_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select the issue date.'),
  }),
  revoke: z.object({ id: uuid, reason: text(3, 300, 'Reason') }),
  rule: z.object({
    id: uuid.optional(),
    rule_text: text(3, 500, 'Rule'),
    display_order: z.coerce.number().int().min(0).max(1000).default(0),
  }),
  placement: z.object({
    student_name: optionalText(100),
    company: text(2, 120, 'Company name'),
    details: optionalText(600),
  }),
  content: z.object({
    upi_id: z.string().trim().max(80),
    upi_qr_url: z
      .string()
      .trim()
      .max(300)
      .refine((v) => v === '' || v.startsWith('/') || v.startsWith('https://'), 'QR image must start with / or https://'),
  }),
}
export const publicApplicationSchema = z.object({
  course_id: uuid,
  full_name: text(2, 100, 'Full name'),
  father_name: text(2, 100, 'Father’s name'),
  email,
  phone,
  college: text(2, 150, 'College / institute'),
  qualification: text(2, 100, 'Qualification'),
  branch: optionalText(100),
  year: text(1, 30, 'Year'),
  city: text(2, 80, 'City'),
  message: optionalText(500),
})

const oneOf = (list: readonly string[], label: string) =>
  z.string().trim().refine((v) => list.includes(v), `Choose a valid ${label}.`)
const optionalOneOf = (list: readonly string[], label: string) =>
  z.string().trim().refine((v) => v === '' || list.includes(v), `Choose a valid ${label}.`).optional().default('')

export const enquirySchema = z.object({
  name: text(2, 100, 'Name'),
  phone,
  email: z.union([email, z.literal('')]).optional().default(''),
  company: optionalText(120),
  service: oneOf(ENQUIRY_SERVICES, 'service'),
  budget: optionalOneOf(BUDGETS, 'budget'),
  timeline: optionalOneOf(TIMELINES, 'timeline'),
  message: text(10, 1000, 'Project details'),
})

export const updateEnquirySchema = z.object({
  id: uuid,
  status: z.enum(['new', 'contacted', 'closed']),
  notes: optionalText(300),
})

export const generateDirectSchema = z.object({
  application_id: z.union([uuid, z.literal('')]).optional().default(''),
  student_name: text(2, 100, 'Name on certificate'),
  internship_title: text(2, 150, 'Internship title'),
  duration: text(1, 60, 'Duration'),
  issue_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select the issue date.'),
})

export const jobApplicationSchema = z.object({
  job_id: uuid,
  full_name: text(2, 100, 'Full name'),
  email,
  phone,
  city: text(2, 80, 'City'),
  experience: text(1, 60, 'Experience'),
  current_salary: optionalText(40),
  expected_salary: optionalText(40),
  message: optionalText(500),
})

export const jobSchema = z.object({
  id: uuid.optional(),
  title: text(2, 120, 'Job title'),
  location: optionalText(100),
  job_type: oneOf(JOB_TYPES, 'job type'),
  experience: optionalText(60),
  description: optionalText(3000),
})

export const updateJobApplicationSchema = z.object({
  id: uuid,
  status: z.enum(['new', 'shortlisted', 'rejected']),
  notes: optionalText(300),
})