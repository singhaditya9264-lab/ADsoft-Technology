import Link from 'next/link'
import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { fmtDate } from '@/lib/format'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Certificate verification',
  robots: { index: false, follow: false },
}

export default async function VerifyResult({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = await params
  const id = decodeURIComponent(certId).trim().toUpperCase()

  let cert: {
    certificate_id: string
    student_name: string
    internship_title: string
    duration: string
    issue_date: string
    status: 'valid' | 'revoked'
  } | null = null

  if (/^[A-Z0-9-]{6,30}$/.test(id)) {
    // Service role is used on the server so only these public fields are exposed.
    const { data } = await createAdminClient()
      .from('certificates')
      .select('certificate_id, student_name, internship_title, duration, issue_date, status')
      .eq('certificate_id', id)
      .maybeSingle()
    cert = data
  }

  return (
    <div className="container section">
      <div className={`card verify-box ${cert ? (cert.status === 'valid' ? 'verify-valid' : 'verify-revoked') : ''}`}>
        {!cert ? (
          <>
            <h1>Certificate not found</h1>
            <p className="muted">No certificate matches this ID. Check the ID and try again.</p>
          </>
        ) : cert.status === 'revoked' ? (
          <>
            <h1>Invalid: certificate revoked</h1>
            <p className="muted">This certificate has been revoked by ADSoft Technology and is no longer valid.</p>
            <dl className="dl">
              <dt>Certificate ID</dt>
              <dd>{cert.certificate_id}</dd>
            </dl>
          </>
        ) : (
          <>
            <h1>Valid certificate</h1>
            <p className="muted">This certificate was issued by ADSoft Technology Pvt. Ltd.</p>
            <dl className="dl">
              <dt>Certificate ID</dt>
              <dd>{cert.certificate_id}</dd>
              <dt>Student</dt>
              <dd>{cert.student_name}</dd>
              <dt>Internship</dt>
              <dd>{cert.internship_title}</dd>
              <dt>Duration</dt>
              <dd>{cert.duration}</dd>
              <dt>Issued on</dt>
              <dd>{fmtDate(cert.issue_date)}</dd>
            </dl>
          </>
        )}
        <p style={{ marginTop: '1.25rem' }}>
          <Link href="/verify" className="btn btn-outline">Verify another certificate</Link>
        </p>
      </div>
    </div>
  )
}
