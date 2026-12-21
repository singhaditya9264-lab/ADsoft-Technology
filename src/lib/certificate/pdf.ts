import 'server-only'
import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib'
import QRCode from 'qrcode'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { SITE, fullAddress } from '@/lib/site'

export type CertData = {
  certificate_id: string
  student_name: string
  internship_title: string
  duration: string
  issue_date: string // YYYY-MM-DD
}

// The built-in PDF fonts only support Latin characters.
const latin = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D]/g, '')

export async function generateCertificatePdf(c: CertData): Promise<Uint8Array> {
  const W = 841.89
  const H = 595.28
  const pdf = await PDFDocument.create()
  pdf.setTitle(`Internship Certificate ${c.certificate_id}`)
  pdf.setAuthor(SITE.name)
  const page = pdf.addPage([W, H])

  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold)
  const sans = await pdf.embedFont(StandardFonts.Helvetica)
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique)

  const blue = rgb(0.043, 0.227, 0.58)
  const orange = rgb(0.96, 0.486, 0)
  const ink = rgb(0.08, 0.13, 0.24)
  const muted = rgb(0.36, 0.4, 0.52)

  const fit = (text: string, font: PDFFont, size: number, maxWidth: number) => {
    let s = size
    while (s > 8 && font.widthOfTextAtSize(text, s) > maxWidth) s -= 1
    return s
  }
  const center = (text: string, y: number, font: PDFFont, size: number, color = ink, maxWidth = W - 160) => {
    const t = latin(text)
    const s = fit(t, font, size, maxWidth)
    page.drawText(t, { x: (W - font.widthOfTextAtSize(t, s)) / 2, y, size: s, font, color })
  }

  // Border
  page.drawRectangle({ x: 20, y: 20, width: W - 40, height: H - 40, borderColor: blue, borderWidth: 4 })
  page.drawRectangle({ x: 30, y: 30, width: W - 60, height: H - 60, borderColor: orange, borderWidth: 1.5 })

  // Logo
  const logo = await pdf.embedPng(await readFile(path.join(process.cwd(), 'public', 'logo.png')))
  const ld = logo.scaleToFit(150, 100)
  page.drawImage(logo, { x: (W - ld.width) / 2, y: H - 44 - ld.height, width: ld.width, height: ld.height })

  center('CERTIFICATE OF INTERNSHIP', 420, serifBold, 30, blue)
  center('This is to certify that', 388, sans, 13, muted)
  center(c.student_name, 345, serifBold, 34, ink, W - 200)
  page.drawLine({ start: { x: 220, y: 335 }, end: { x: W - 220, y: 335 }, thickness: 1, color: orange })
  center('has successfully completed the internship program in', 310, sans, 13, muted)
  center(c.internship_title, 278, sansBold, 22, orange, W - 200)

  const issued = new Date(`${c.issue_date}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  center(`Duration: ${c.duration}`, 248, sans, 13, ink)
  center(`Date of issue: ${issued}`, 228, sans, 13, ink)

  // Signature block (left)
  page.drawLine({ start: { x: 70, y: 185 }, end: { x: 250, y: 185 }, thickness: 0.8, color: ink })
  page.drawText('Authorized Signatory', { x: 70, y: 172, size: 10, font: sansBold, color: ink })
  page.drawText(SITE.name, { x: 70, y: 159, size: 9, font: sans, color: muted })

  page.drawText(`Certificate ID: ${c.certificate_id}`, { x: 70, y: 130, size: 10, font: sansBold, color: blue })
  page.drawText(`Verify online: ${SITE.url}/verify/${c.certificate_id}`, { x: 70, y: 116, size: 8, font: sans, color: muted })

  // QR code (right)
  const qr = await pdf.embedPng(await QRCode.toBuffer(`${SITE.url}/verify/${c.certificate_id}`, { margin: 1, width: 300 }))
  page.drawImage(qr, { x: W - 170, y: 112, width: 90, height: 90 })
  page.drawText('Scan to verify', { x: W - 158, y: 100, size: 8, font: sans, color: muted })

  center(SITE.tagline, 80, italic, 11, blue)
  center(`${SITE.name}  |  ${fullAddress}  |  ${SITE.phone}  |  ${SITE.email}`, 58, sans, 8.5, muted, W - 90)

  return pdf.save()
}
