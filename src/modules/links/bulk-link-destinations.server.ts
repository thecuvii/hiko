import { Effect, Schema } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { assert } from '@/server/assert'
import type { LinkDestinationChange } from './link-destination-change'
import { LinkRepository } from './link.repository.server'
import { LinkInput } from './link.schema'
import type { LinkRecord } from './link.schema'

type Outcome =
  | { id: string; ok: true; changed: boolean; item: LinkRecord }
  | { id: string; ok: false; error: string }

// Uses the ordinary repository's guarded batch and atomic audit records. Only the default URL changes.
export const bulkLinkDestinations = (edits: readonly LinkDestinationChange[]) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    yield* assert(edits.length > 0 && edits.length <= 100, 'BATCH_LIMIT', 'Choose between 1 and 100 links.')
    yield* assert(
      new Set(edits.map((edit) => edit.id)).size === edits.length,
      'DUPLICATE_LINK',
      'Choose each link once.',
    )
    const repo = yield* LinkRepository
    const records = new Map(
      (yield* repo.getMany(
        actor.organizationId,
        edits.map((edit) => edit.id),
      )).map((item) => [item.id, item]),
    )
    const outcomes = new Map<string, Outcome>()
    const changes = edits.flatMap((edit) => {
      const record = records.get(edit.id)
      const error = !record
        ? 'Link not found.'
        : !Number.isInteger(edit.version) || edit.version < 1
          ? 'A link version is required.'
          : record.version !== edit.version
            ? 'Someone else changed this link. Load the latest version before saving.'
            : !Schema.is(LinkInput.fields.destination)(edit.destination)
              ? 'Enter an http:// or https:// destination URL without credentials, up to 4096 characters.'
              : null
      if (error || !record) {
        outcomes.set(edit.id, { id: edit.id, ok: false, error: error ?? 'Link not found.' })
        return []
      }
      const destination = new URL(edit.destination).href
      if (destination.length > 4096) {
        outcomes.set(edit.id, {
          id: edit.id,
          ok: false,
          error: 'The destination URL exceeds 4096 characters.',
        })
        return []
      }
      if (destination === record.destination) {
        outcomes.set(edit.id, { id: edit.id, ok: true, changed: false, item: record })
        return []
      }
      return [
        {
          record: {
            ...record,
            destination,
            updatedAt: Date.now(),
            destinationStatus: null,
            destinationCheckedAt: null,
            destinationFailure: null,
          },
          version: edit.version,
          audit: { actor, action: 'link.updated', details: { changes: ['destination'] } },
        },
      ]
    })
    const written = yield* repo.writeMany(changes)
    written.forEach((result, index) => {
      const id = changes[index].record.id
      outcomes.set(
        id,
        result.ok
          ? { id, ok: true, changed: true, item: result.item }
          : { id, ok: false, error: result.error.message },
      )
    })
    return edits.map((edit) => outcomes.get(edit.id)!)
  })
