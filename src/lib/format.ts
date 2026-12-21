export const fmtDate = (v: string | null | undefined) =>
  v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '—'

export const fmtMoney = (v: number | string | null | undefined) =>
  v === null || v === undefined || v === '' ? 'To be announced' : `₹${Number(v).toLocaleString('en-IN')}`

export const label = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
