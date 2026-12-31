import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { KeyRepository } from './api-key.repository.server'

export const revokeKey = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('keys:write')
    if (!(yield* (yield* KeyRepository).revoke(actor.organizationId, id, actor)))
      return yield* fail('NOT_FOUND', 'API key not found or already revoked.', 404)
  })
