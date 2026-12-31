import { Effect } from 'effect'
import { DomainRepository } from './domain.repository.server'
import type { Domain } from './domain.repository.server'
import type { AuditActor } from '@/modules/audit/audit-actor'
import { DomainProvider } from './domain-provider.server'
import { withDomainOperation } from './with-domain-operation.server'
import { domainRetryDelay } from './domain-retry-delay'

// Atomically reject in-use domains and prevent new links before touching the provider.
// Keep the deleting record so an interrupted provider cleanup can be retried.
export const removeDomain = (record: Domain, actor: AuditActor, withLinks = false) =>
  withDomainOperation(record, (fresh) =>
    Effect.gen(function* () {
      const repo = yield* DomainRepository
      yield* repo.beginRemoval(fresh.organizationId, fresh.id, withLinks)
      // Provider cleanup may fail; another serving domain can take the default immediately.
      yield* repo.ensureDefault(fresh.organizationId)
      // Example domains hold no provider resource.
      if (fresh.provider !== 'example')
        yield* (yield* DomainProvider)
          .remove(fresh)
          .pipe(
            Effect.tapError((error) =>
              repo.deferRemoval(
                fresh.organizationId,
                fresh.id,
                error.code,
                Date.now() + domainRetryDelay(fresh),
              ),
            ),
          )
      yield* repo.remove(fresh.organizationId, fresh.id, actor)
      return null
    }),
  )
