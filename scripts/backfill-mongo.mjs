// One-time (re-runnable) copy of all existing students from Supabase into MongoDB.
// Run:  node --env-file=.env.local scripts/backfill-mongo.mjs
import { createClient } from '@supabase/supabase-js'
import { MongoClient } from 'mongodb'

const { NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, MONGODB_URI, MONGODB_DB } = process.env
if (!NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !MONGODB_URI) {
  console.error('Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and MONGODB_URI in .env.local first.')
  process.exit(1)
}

const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const mongo = await new MongoClient(MONGODB_URI).connect()
const col = mongo.db(MONGODB_DB || 'adsoft').collection('student_contacts')
await col.createIndex({ supabase_user_id: 1 }, { unique: true })
await col.createIndex({ email: 1 })

const { data: profiles, error } = await supabase.from('profiles').select('id, full_name, father_name, phone, created_at').eq('role', 'student')
if (error) throw error

const emails = new Map()
for (let page = 1; ; page++) {
  const { data, error: e } = await supabase.auth.admin.listUsers({ page, perPage: 1000 })
  if (e) throw e
  data.users.forEach((u) => emails.set(u.id, u.email))
  if (data.users.length < 1000) break
}

const { data: apps } = await supabase.from('applications').select('student_id, college, created_at').order('created_at', { ascending: true })
const college = new Map((apps ?? []).map((a) => [a.student_id, a.college])) // latest application wins

let n = 0
for (const p of profiles) {
  const fields = { name: p.full_name, father_name: p.father_name, email: emails.get(p.id), phone: p.phone, marketing_consent: true, updated_at: new Date() }
  if (college.has(p.id)) fields.college = college.get(p.id)
  await col.updateOne({ supabase_user_id: p.id }, { $set: fields, $setOnInsert: { created_at: new Date(p.created_at), source: 'website' } }, { upsert: true })
  n++
}
console.log(`Synced ${n} students to MongoDB.`)
await mongo.close()
