import { Effect, Schema } from 'effect'
import { addDays } from 'date-fns'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { randomToken } from '@/server/random-token'
import { sha256 } from '@/server/sha256'
import { authorize } from '@/modules/auth/authorize.server'
import { InviteLinkInput } from './invite-link-input.schema'
import { OrganizationRepository } from './organization.repository.server'

export const createInviteLink = (input: unknown) =>
  Effect.gen(function* () {
    const actor = yield* authorize('members:write')
    const data = yield* Schema.decodeUnknownEffect(InviteLinkInput)(input).pipe(
      Effect.mapError(
        () =>
          new AppError({
            code: 'INVALID_INVITE',
            message: 'Choose a role and expiration between 1 and 30 days.',
            status: 400,
          }),
      ),
    )
    const token = randomToken()
    yield* (yield* OrganizationRepository).invite(
      {
        id: crypto.randomUUID(),
        organizationId: actor.organizationId,
        role: data.role,
        expiresAt: addDays(Date.now(), data.days).getTime(),
        tokenHash: yield* attempt(() => sha256(token)),
        createdBy: actor.id,
        createdAt: Date.now(),
      },
      actor,
    )
    return { token }
  })
