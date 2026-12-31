import { Effect } from 'effect'
import type { Domain } from '@/modules/domains/domain.repository.server'
import type { LinkRecord } from './link.schema'
import { draftLink } from './draft-link.server'
import { hashLinkDraft } from './hash-link-draft.server'

// Validates input into the record that would be stored, hashing a new password once.
export const prepareLink = (input: unknown, existing: LinkRecord | null, domain?: Domain) =>
  draftLink(input, existing, domain).pipe(Effect.flatMap(hashLinkDraft))
