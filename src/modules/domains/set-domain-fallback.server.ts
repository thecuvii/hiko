import { Effect, Schema } from 'effect'
import { AppError } from '@/server/app-error'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { DomainRepository } from './domain.repository.server'
import type { Domain } from './domain.repository.server'
import { DomainFallbackInput } from './domain-fallback.schema'

// A fallback on the domain's own addresses would send unknown and gone short codes back to themselves.
const pointsHome = (record: Domain, fallbackUrl: string) => {
  const { hostname, pathname } = new URL(fallbackUrl)
  return (
    hostname === record.hostname &&
    (record.basePath === '' || pathname === record.basePath || pathname.startsWith(`${record.basePath}/`))
  )
}

export const setDomainFallback = (id: string, input: unknown) =>
  Effect.gen(function* () {
    const actor = yield* authorize('domains:write')
    const { fallbackUrl } = yield* Schema.decodeUnknownEffect(DomainFallbackInput)(input).pipe(
      Effect.mapError(
        () =>
          new AppError({
            code: 'INVALID_FALLBACK',
            message: 'Enter an http:// or https:// URL without credentials.',
            status: 400,
          }),
      ),
    )
    const repo = yield* DomainRepository
    const record = yield* repo.get(actor.organizationId, id)
    if (!record) return yield* fail('NOT_FOUND', 'Domain not found.', 404)
    yield* assert(
      record.provider !== 'example',
      'EXAMPLE_DOMAIN',
      'Example domains never serve links. Delete it and connect your own domain.',
      409,
    )
    yield* assert(
      fallbackUrl === null || !pointsHome(record, fallbackUrl),
      'INVALID_FALLBACK',
      'Choose a fallback outside this domain’s short links, or visitors would loop back here.',
      400,
    )
    if (record.fallbackUrl === fallbackUrl) return record
    if (!(yield* repo.setFallback(record, actor, fallbackUrl)))
      return yield* fail('DOMAIN_DELETING', 'This domain is being deleted. Refresh and try again.', 409)
    return { ...record, fallbackUrl }
  })
