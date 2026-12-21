import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'

export async function logActivity(
  actorId: string,
  action: string,
  entity: string,
  entityId?: string | null,
  details?: Record<string, unknown>,
) {
  await createAdminClient()
    .from('activity_logs')
    .insert({ actor_id: actorId, action, entity, entity_id: entityId ?? null, details: details ?? null })
}
