import 'server-only'

// Talks to Cloudinary's REST API with plain fetch (works on Node and on Cloudflare Workers).

async function sha1Hex(input: string) {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function sign(params: Record<string, string | number>) {
  const toSign = Object.keys(params)
    .filter((k) => params[k] !== '' && params[k] !== undefined)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  return sha1Hex(toSign + process.env.CLOUDINARY_API_SECRET!)
}

const base = () => `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}`

/** Uploads a PRIVATE file (only reachable through a signed link), e.g. a resume. Returns its public_id. */
export async function uploadPrivateFile(data: Uint8Array, opts: { folder: string; ext: string }) {
  const timestamp = Math.floor(Date.now() / 1000)
  const public_id = `${opts.folder}/${crypto.randomUUID()}.${opts.ext}`
  const signature = await sign({ public_id, timestamp, type: 'authenticated' })

  const body = new FormData()
  body.set('file', new Blob([new Uint8Array(data)]), `file.${opts.ext}`)
  body.set('api_key', process.env.CLOUDINARY_API_KEY!)
  body.set('timestamp', String(timestamp))
  body.set('public_id', public_id)
  body.set('type', 'authenticated')
  body.set('signature', signature)

  const res = await fetch(`${base()}/raw/upload`, { method: 'POST', body })
  if (!res.ok) throw new Error(`Cloudinary upload failed (${res.status})`)
  const json = (await res.json()) as { public_id: string }
  return json.public_id
}

/** Short-lived download link for a private file. Create it only for a verified admin. */
export async function privateDownloadUrl(publicId: string, seconds = 300) {
  const timestamp = Math.floor(Date.now() / 1000)
  const params = { public_id: publicId, timestamp, type: 'authenticated', expires_at: timestamp + seconds }
  const signature = await sign(params)
  const q = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    type: 'authenticated',
    expires_at: String(timestamp + seconds),
    api_key: process.env.CLOUDINARY_API_KEY!,
    signature,
  })
  return `${base()}/raw/download?${q.toString()}`
}