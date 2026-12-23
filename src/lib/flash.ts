import { redirect } from 'next/navigation'

// Supports an optional #anchor at the end of the path, e.g. '/contact#enquiry'.
function build(path: string, key: string, message: string) {
  const [base, hash] = path.split('#')
  return `${base}${base.includes('?') ? '&' : '?'}${key}=${encodeURIComponent(message)}${hash ? `#${hash}` : ''}`
}

export function fail(path: string, message: string): never {
  redirect(build(path, 'error', message))
}

export function ok(path: string, message: string): never {
  redirect(build(path, 'msg', message))
}