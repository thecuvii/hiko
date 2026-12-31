import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { AuditRepository } from './audit.repository.server'

export const listAuditActors = Effect.gen(function* () {
  const actor = yield* authorize('audit:read')
  return yield* (yield* AuditRepository).actors(actor.organizationId)
})
