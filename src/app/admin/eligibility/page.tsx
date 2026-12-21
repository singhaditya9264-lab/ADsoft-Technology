import Flash from '@/components/Flash'
import { deleteRule, saveRule } from '@/actions/admin'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export default async function AdminEligibility({ searchParams }: { searchParams: Promise<{ error?: string; msg?: string }> }) {
  const sp = await searchParams
  await requireAdmin('eligibility')
  const supabase = await createClient()
  const { data } = await supabase.from('eligibility_rules').select('*').order('display_order')
  return (
    <div className="stack">
      <h1 style={{ fontSize: '1.8rem' }}>Certificate eligibility rules</h1>
      <Flash error={sp.error} msg={sp.msg} />
      <p className="muted">Active rules are shown on the Internship page and in the student dashboard. Add the final rules when they are decided.</p>
      <section className="card">
        <h2>Add a rule</h2>
        <form action={saveRule} className="form form-wide">
          <div className="field"><label htmlFor="n-rule">Rule text</label><textarea id="n-rule" name="rule_text" required maxLength={500} /></div>
          <div className="field"><label htmlFor="n-order">Display order</label><input id="n-order" name="display_order" type="number" min="0" max="1000" defaultValue={0} /></div>
          <label className="check"><input type="checkbox" name="is_active" defaultChecked /> Show publicly</label>
          <button className="btn btn-primary" type="submit">Add rule</button>
        </form>
      </section>
      {(data ?? []).map((r: any) => (
        <div className="card" key={r.id}>
          <form action={saveRule} className="form form-wide">
            <input type="hidden" name="id" value={r.id} />
            <div className="field"><label>Rule text</label><textarea name="rule_text" defaultValue={r.rule_text} required maxLength={500} /></div>
            <div className="field"><label>Display order</label><input name="display_order" type="number" min="0" max="1000" defaultValue={r.display_order} /></div>
            <label className="check"><input type="checkbox" name="is_active" defaultChecked={r.is_active} /> Show publicly</label>
            <div className="inline-form"><button className="btn btn-secondary btn-sm" type="submit">Save</button></div>
          </form>
          <form action={deleteRule} style={{ marginTop: '.5rem' }}><input type="hidden" name="id" value={r.id} /><button className="btn btn-danger btn-sm" type="submit">Delete</button></form>
        </div>
      ))}
    </div>
  )
}
