import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import type { LinkDraft } from './draft-link.server'
import type { LinkWrite } from './link.repository.server'
import { hashLinkPassword } from './hash-link-password.server'

// Turns a validated draft into a storable write by hashing its new password, if any.
export const hashLinkDraft = ({ passwordHash, ...draft }: LinkDraft) =>
  Effect.gen(function* () {
    const hash = passwordHash ? yield* attempt(() => hashLinkPassword(passwordHash.unhashed)) : passwordHash
    return { ...draft, passwordHash: hash } satisfies LinkWrite
  })
