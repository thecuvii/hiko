import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import type { AuditFilter } from './audit-filter'
import { AuditRepository } from './audit.repository.server'

// A link's own history is readable by anyone who can read links.
export const listAudit = (filter: AuditFilter, cursor?: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize(filter.target && filter.category === 'link' ? 'links:read' : 'audit:read')
    return yield* (yield* AuditRepository).list(actor.organizationId, filter, cursor)
  })
