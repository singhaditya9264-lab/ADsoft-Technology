import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateCertificatePdf } from '@/lib/certificate/pdf'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse('Not found', { status: 404 })

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return new NextResponse('Please log in.', { status: 401 })

  // RLS: students only see their own certificates; admins need the "certificates" permission.
  const { data: cert } = await supabase.from('certificates').select('*').eq('id', id).maybeSingle()
  if (!cert) return new NextResponse('Not found', { status: 404 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin' && cert.status !== 'valid') return new NextResponse('This certificate is not available.', { status: 403 })

  const pdf = await generateCertificatePdf(cert)
  return new NextResponse(new Blob([new Uint8Array(pdf)], { type: 'application/pdf' }), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${cert.certificate_id}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
