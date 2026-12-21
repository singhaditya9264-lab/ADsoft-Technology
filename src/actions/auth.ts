'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fail, ok } from '@/lib/flash'
import { loginSchema, registerSchema } from '@/lib/validations'
import { SITE } from '@/lib/site'
import { syncStudentContact } from '@/lib/mongo'

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail('/register', parsed.error.issues[0].message)

  const supabase = await createClient()
  const { data: signUp, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      // Role is never taken from user input: new accounts are always students.
      data: { full_name: parsed.data.full_name, phone: parsed.data.phone, father_name: parsed.data.father_name, marketing_consent: true },
      emailRedirectTo: `${SITE.url}/login`,
    },
  })
  if (error) fail('/register', 'Could not create the account. Check your details or try a different email.')
  if (signUp.user) {
    await syncStudentContact({
      supabase_user_id: signUp.user.id,
      name: parsed.data.full_name,
      father_name: parsed.data.father_name,
      email: parsed.data.email,
      phone: parsed.data.phone,
    })
  }
  ok('/login', 'Account created. Check your email to confirm your address, then log in.')
}

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail('/login', 'Enter your email and password.')

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error || !data.user) fail('/login', 'Incorrect email or password, or email not confirmed yet.')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
  redirect(profile?.role === 'admin' ? '/admin' : '/dashboard')
}

export async function logoutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
