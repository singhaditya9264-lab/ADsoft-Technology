/** Detects the real file type from the first bytes (the browser-supplied type can be faked). */
export function detectFileType(buf: Uint8Array): { mime: string; ext: string } | null {
  const b = buf
  if (b.length > 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { mime: 'image/png', ext: 'png' }
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' }
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50)
    return { mime: 'image/webp', ext: 'webp' }
  if (b.length > 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return { mime: 'application/pdf', ext: 'pdf' }
  return null
}
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024
/** Resume check: PDF, Word (.doc) or Word (.docx), verified from the file's first bytes. */
export function detectResume(b: Uint8Array, filename: string): { ext: 'pdf' | 'doc' | 'docx' } | null {
  const name = filename.toLowerCase()
  if (b.length > 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return { ext: 'pdf' }
  if (b.length > 8 && b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0 && name.endsWith('.doc')) return { ext: 'doc' }
  if (b.length > 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04 && name.endsWith('.docx')) return { ext: 'docx' }
  return null
}
