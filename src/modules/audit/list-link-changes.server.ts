import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { AuditRepository } from './audit.repository.server'

// Anyone who can read links may see what changed them, so charts can mark those moments.
export const listLinkChanges = (window: { from: number; to: number }, target?: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    return { items: yield* (yield* AuditRepository).linkChanges(actor.organizationId, window, target) }
  })
