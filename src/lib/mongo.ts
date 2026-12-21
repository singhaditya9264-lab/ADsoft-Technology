import 'server-only'
import { MongoClient, type Collection } from 'mongodb'

/**
 * Optional MongoDB copy of basic student contact details, used for marketing.
 * If MONGODB_URI is not set, everything here quietly does nothing.
 * Supabase stays the main database; MongoDB failures never break the website.
 */
export type StudentContact = {
  supabase_user_id: string
  name?: string
  father_name?: string | null
  email?: string
  phone?: string | null
  college?: string
}

const globalForMongo = globalThis as unknown as { _mongo?: Promise<MongoClient>; _mongoIndexed?: boolean }

function client() {
  if (!process.env.MONGODB_URI) return null
  globalForMongo._mongo ??= new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 }).connect()
  return globalForMongo._mongo
}

async function contacts(): Promise<Collection | null> {
  const c = client()
  if (!c) return null
  const col = (await c).db(process.env.MONGODB_DB || 'adsoft').collection('student_contacts')
  if (!globalForMongo._mongoIndexed) {
    await col.createIndex({ supabase_user_id: 1 }, { unique: true })
    await col.createIndex({ email: 1 })
    globalForMongo._mongoIndexed = true
  }
  return col
}

/** Creates or updates one student's marketing record. */
export async function syncStudentContact(data: StudentContact) {
  try {
    const col = await contacts()
    if (!col) return
    const { supabase_user_id, ...fields } = data
    await col.updateOne(
      { supabase_user_id },
      { $set: { ...fields, marketing_consent: true, updated_at: new Date() }, $setOnInsert: { created_at: new Date(), source: 'website' } },
      { upsert: true },
    )
  } catch (e) {
    console.error('MongoDB sync failed', e instanceof Error ? e.message : e)
  }
}
