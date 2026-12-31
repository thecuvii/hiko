import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { AnalyticsShareRepository } from './analytics-share.repository.server'
import { authorizeAnalyticsSharing } from './authorize-analytics-sharing.server'

export const revokeAnalyticsShare = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorizeAnalyticsSharing
    if (!(yield* (yield* AnalyticsShareRepository).revoke(actor.organizationId, id, actor)))
      return yield* fail('NOT_FOUND', 'Share not found or already revoked.', 404)
    return { ok: true }
  })
