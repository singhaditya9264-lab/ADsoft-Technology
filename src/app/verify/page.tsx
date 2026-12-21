import { redirect } from 'next/navigation'
import Flash from '@/components/Flash'
import JsonLd from '@/components/JsonLd'
import { breadcrumbLd, buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: 'Verify Certificate',
  description: 'Check whether an ADSoft Technology internship certificate is genuine by entering its certificate ID.',
  path: '/verify',
})

async function go(formData: FormData) {
  'use server'
  const id = String(formData.get('certificate_id') ?? '').trim().toUpperCase()
  if (!/^[A-Z0-9-]{6,30}$/.test(id)) redirect('/verify?error=' + encodeURIComponent('Enter a valid certificate ID.'))
  redirect(`/verify/${id}`)
}

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams
  return (
    <div className="container section">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Verify Certificate', path: '/verify' }])} />
      <div className="section-head">
        <h1>Verify a certificate</h1>
        <p className="muted">Enter the certificate ID printed on the certificate, or scan its QR code.</p>
      </div>
      <Flash error={sp.error} />
      <form action={go} className="form">
        <div className="field">
          <label htmlFor="certificate_id">Certificate ID</label>
          <input id="certificate_id" name="certificate_id" type="text" required maxLength={30} placeholder="ADS-2026-XXXXXXXX" autoComplete="off" />
        </div>
        <button className="btn btn-primary" type="submit">Verify</button>
      </form>
    </div>
  )
}
