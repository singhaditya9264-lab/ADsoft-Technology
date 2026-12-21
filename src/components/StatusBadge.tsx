import { label } from '@/lib/format'

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status}`}>{label(status)}</span>
}
