import { Effect } from 'effect'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { DomainRepository } from './domain.repository.server'
import type { Domain } from './domain.repository.server'

export const withDomainOperation = <A, E, R>(
  record: Domain,
  operation: (fresh: Domain) => Effect.Effect<A, E, R>,
) =>
  Effect.gen(function* () {
    const repo = yield* DomainRepository
    const token = crypto.randomUUID()
    return yield* Effect.acquireUseRelease(
      Effect.gen(function* () {
        const acquired = yield* repo.acquireOperation(record.organizationId, record.id, token)
        yield* assert(
          acquired,
          'DOMAIN_BUSY',
          'Domain verification or deletion is already running. Retry shortly.',
          409,
        )
      }),
      () =>
        Effect.gen(function* () {
          const fresh = yield* repo.get(record.organizationId, record.id)
          if (!fresh) return yield* fail('NOT_FOUND', 'Domain not found.', 404)
          return yield* operation(fresh)
        }),
      () => repo.releaseOperation(record.id, token).pipe(Effect.orDie),
    )
  })
