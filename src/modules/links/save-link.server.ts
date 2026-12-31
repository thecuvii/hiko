import { Effect } from 'effect'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { changedLinkFields } from './changed-link-fields'
import { LinkRepository } from './link.repository.server'
import { prepareLink } from './prepare-link.server'
import { randomSlug } from './random-slug'

export const saveLink = (input: unknown, id?: string, version?: number) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    const repo = yield* LinkRepository
    const existing = id ? yield* repo.get(actor.organizationId, id) : null
    if (id && !existing) return yield* fail('NOT_FOUND', 'Link not found.', 404)
    if (id)
      yield* assert(
        Number.isInteger(version) && Number(version) > 0,
        'VERSION_REQUIRED',
        'A link version is required.',
        400,
      )
    let record = yield* prepareLink(input, existing)
    if (!existing) {
      const generated = typeof input === 'object' && input !== null && (!('slug' in input) || !input.slug)
      for (let attempt = 0; ; attempt++) {
        const outcome = yield* Effect.result(repo.write({ record, audit: { actor, action: 'link.created' } }))
        if (outcome._tag === 'Success') return outcome.success
        if (!generated || outcome.failure.code !== 'SLUG_TAKEN' || attempt >= 2)
          return yield* Effect.fail(outcome.failure)
        // Only the generated code changes, so the password is hashed once per save.
        record = { ...record, slug: randomSlug() }
      }
    }
    const changes = changedLinkFields(existing, record)
    // Saving without changes keeps the version, so other editors see no conflict.
    if (!changes.length && existing.version === version) return existing
    return yield* repo.write({
      record,
      audit: { actor, action: 'link.updated', details: { changes } },
      version,
    })
  })
