import { Effect, Result } from 'effect'
import { DomainRepository } from './domain.repository.server'
import { systemActor } from '@/modules/audit/system-actor'
import { removeDomain } from './remove-domain.server'
import { domainRetryDelay } from './domain-retry-delay'

// A deletion counts as stuck once its retries back off past an hour, about 75 minutes of failed cleanups.
const stuckAfter = 60 * 60_000

export const retryDomainDeletions = Effect.gen(function* () {
  const domains = yield* DomainRepository
  const pending = yield* domains.deleting()
  const results = yield* Effect.forEach(pending, (record) => Effect.result(removeDomain(record, systemActor)))
  // Each stuck deletion queues one alert; the domain's alert only ends when the deletion finishes.
  const stuck = pending.flatMap((record, index) => {
    const result = results[index]
    if (!result || Result.isSuccess(result) || result.failure.code === 'DOMAIN_BUSY') return []
    return domainRetryDelay(record) >= stuckAfter ? [record.id] : []
  })
  // A failed write is retried by the next run, which finds the deletion still stuck.
  const marked = yield* Effect.result(domains.setAlert(stuck, 'pending'))
  return { results, marked }
})
