import { redirect } from 'next/navigation'

const join = (path: string) => (path.includes('?') ? '&' : '?')

export function fail(path: string, message: string): never {
  redirect(`${path}${join(path)}error=${encodeURIComponent(message)}`)
}

export function ok(path: string, message: string): never {
  redirect(`${path}${join(path)}msg=${encodeURIComponent(message)}`)
}
