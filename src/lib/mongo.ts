import 'server-only'
import { MongoClient, type Collection } from 'mongodb'

/**
 * Optional MongoDB copy of applicant details for marketing.
 * Supabase is the main database. If MONGODB_URI is missing, or MongoDB cannot be reached, this does nothing
 * and the website keeps working.
 */
export type Applicant = {
  email: string
  name: string
  father_name: string
  phone: string
  college: string
  city?: string
  qualification?: string
  program?: string
}

const g = globalThis as unknown as { _mongo?: Promise<MongoClient>; _mongoIndexed?: boolean }

async function applicants(): Promise<Collection | null> {
  if (!process.env.MONGODB_URI) return null
  g._mongo ??= new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 }).connect()
  const col = (await g._mongo).db(process.env.MONGODB_DB || 'adsoft').collection('applicants')
  if (!g._mongoIndexed) {
    await col.createIndex({ email: 1 }, { unique: true })
    g._mongoIndexed = true
  }
  return col
}

export async function syncApplicant(data: Applicant) {
  try {
    const col = await applicants()
    if (!col) return
    const email = data.email.toLowerCase()
    await col.updateOne(
      { email },
      { $set: { ...data, email, updated_at: new Date() }, $setOnInsert: { created_at: new Date(), source: 'career-application' } },
      { upsert: true },
    )
  } catch (e) {
    console.error('MongoDB sync failed', e instanceof Error ? e.message : e)
  }
}