import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { KeyRepository } from './api-key.repository.server'

export const listKeys = Effect.gen(function* () {
  const actor = yield* authorize('keys:write')
  return yield* (yield* KeyRepository).list(actor.organizationId)
})
