export default function Flash({ error, msg }: { error?: string; msg?: string }) {
  if (error) return <div className="alert alert-error" role="alert">{error.slice(0, 300)}</div>
  if (msg) return <div className="alert alert-ok" role="status">{msg.slice(0, 300)}</div>
  return null
}
