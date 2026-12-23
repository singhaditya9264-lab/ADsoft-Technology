'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fail } from '@/lib/flash'
import { loginSchema } from '@/lib/validations'

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) fail('/admin-login', 'Enter your email and password.')

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error || !data.user) fail('/admin-login', 'Incorrect email or password.')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
  if (profile?.role !== 'admin') {
    await supabase.auth.signOut()
    fail('/admin-login', 'This login is only for administrators.')
  }
  redirect('/admin')
}

export async function logoutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}