import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { sha256 } from '@/server/sha256'
import { OrganizationRepository } from './organization.repository.server'

export const acceptInviteLink = (userId: string, token: string) =>
  Effect.gen(function* () {
    yield* assert(/^[a-f0-9]{64}$/.test(token), 'INVALID_INVITE', 'This invite link is invalid or expired.')
    const hash = yield* attempt(() => sha256(token))
    const result = yield* (yield* OrganizationRepository).joinByInvite(hash, userId)
    if (!result) return yield* fail('INVALID_INVITE', 'This invite link is invalid, revoked or expired.', 404)
    yield* assert(result.joined, 'INVALID_INVITE', 'This invite link is no longer available.', 409)
    return { organizationId: result.organizationId }
  })
