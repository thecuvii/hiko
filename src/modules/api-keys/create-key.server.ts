import { Effect, Schema } from 'effect'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { assert } from '@/server/assert'
import { randomToken } from '@/server/random-token'
import { sha256 } from '@/server/sha256'
import { authorize } from '@/modules/auth/authorize.server'
import { KeyRepository } from './api-key.repository.server'
import { KeyInput } from './key-input.schema'
import { keyScopes } from './key-scopes'

export const createKey = (input: unknown) =>
  Effect.gen(function* () {
    const actor = yield* authorize('keys:write')
    const data = yield* Schema.decodeUnknownEffect(KeyInput)(input).pipe(
      Effect.mapError(
        () =>
          new AppError({ code: 'INVALID_KEY', message: 'Enter a name and link permissions.', status: 400 }),
      ),
    )
    yield* assert(
      !data.expiresAt || data.expiresAt > Date.now(),
      'INVALID_EXPIRATION',
      'Choose a future expiration date.',
    )
    const token = `hiko_${randomToken()}`
    const id = crypto.randomUUID()
    yield* (yield* KeyRepository).create(
      {
        id,
        organizationId: actor.organizationId,
        name: data.name,
        prefix: token.slice(0, 14),
        tokenHash: yield* attempt(() => sha256(token)),
        // Every key reads links, which writing them and the read-only extras build on.
        scopes: keyScopes.filter((scope) => scope === 'links:read' || data.scopes.includes(scope)),
        createdBy: actor.id,
        createdAt: Date.now(),
        expiresAt: data.expiresAt ?? null,
        revokedAt: null,
        lastUsedAt: null,
      },
      actor,
    )
    return { id, token }
  })
