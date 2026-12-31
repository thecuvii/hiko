import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { randomToken } from '@/server/random-token'
import { sha256 } from '@/server/sha256'
import { authorize } from '@/modules/auth/authorize.server'
import { KeyRepository } from './api-key.repository.server'

// Issues a new secret for a key, keeping its name, access and expiry.
export const rollKey = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('keys:write')
    const token = `hiko_${randomToken()}`
    const rolled = yield* (yield* KeyRepository).roll(
      actor.organizationId,
      id,
      { prefix: token.slice(0, 14), tokenHash: yield* attempt(() => sha256(token)) },
      actor,
    )
    if (!rolled) return yield* fail('NOT_FOUND', 'API key not found, expired or revoked.', 404)
    return { token }
  })
