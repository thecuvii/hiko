import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { sha256 } from '@/server/sha256'
import { OrganizationRepository } from './organization.repository.server'

// What a visitor joins through an invite link, shown before they accept it.
export const previewInviteLink = (token: string) =>
  Effect.gen(function* () {
    yield* assert(/^[a-f0-9]{64}$/.test(token), 'INVALID_INVITE', 'This invite link is invalid or expired.')
    const hash = yield* attempt(() => sha256(token))
    const record = yield* (yield* OrganizationRepository).invitePreview(hash)
    if (!record) return yield* fail('INVALID_INVITE', 'This invite link is invalid, revoked or expired.', 404)
    return {
      organizationName: record.organizationName,
      role: record.role,
      inviter: record.inviterName || record.inviterEmail || null,
    }
  })
