import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type Profile = { id: string; full_name: string; phone: string | null; role: 'student' | 'admin' }

export async function getSession() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('id, full_name, phone, role').eq('id', user.id).single()
  if (!profile) return null
  return { user, profile: profile as Profile }
}

export async function requireUser() {
  const session = await getSession()
if (!session) redirect('/admin-login')
    return session
}

export async function requireAdmin(permission?: string) {
  const session = await requireUser()
  if (session.profile.role !== 'admin') redirect('/admin-login')
  const supabase = await createClient()
  const { data } = await supabase.from('admin_permissions').select('permission').eq('admin_id', session.user.id)
  const perms = (data ?? []).map((r: { permission: string }) => r.permission)
  const all = perms.includes('all')
  const can = (p: string) => all || perms.includes(p)
  if (permission && !can(permission)) {
    redirect('/admin?error=' + encodeURIComponent('You do not have permission for that section.'))
  }
  return { ...session, perms, can }
  
}
