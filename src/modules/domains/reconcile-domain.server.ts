import { Effect } from 'effect'
import { addDays, addHours, addMinutes } from 'date-fns'
import { DomainRepository } from './domain.repository.server'
import type { Domain } from './domain.repository.server'
import { DomainProvider } from './domain-provider.server'
import { withDomainOperation } from './with-domain-operation.server'
import { domainReady } from './domain-ready'
import { domainAlertState } from './domain-alert-state'
import { diagnoseFailure } from '@/server/diagnose-failure.server'

// Only conclusive provider answers take a serving connection offline.
const unservable = new Set(['ROUTE_CONFLICT', 'DOMAIN_BOUND_ELSEWHERE'])
export const reconcileDomain = (record: Domain) =>
  withDomainOperation(record, (fresh) =>
    Effect.gen(function* () {
      const repo = yield* DomainRepository
      if (fresh.providerStatus === 'deleting' || fresh.provider === 'example') return fresh
      const provider = yield* DomainProvider
      const checked = yield* provider.inspect(fresh).pipe(Effect.result)
      if (checked._tag === 'Failure') yield* diagnoseFailure('domain.inspect', checked.failure)
      const lastCheckedAt = Date.now()
      const checkedState =
        checked._tag === 'Success'
          ? {
              ...fresh,
              ...checked.success,
              lastCheckedAt,
              nextCheckAt: (checked.success.lastError || !domainReady({ ...fresh, ...checked.success })
                ? addMinutes(Date.now(), 5)
                : // Other routes can override a path at any time, so path connections are checked hourly.
                  fresh.provider === 'cloudflare-route'
                  ? addHours(Date.now(), 1)
                  : addDays(Date.now(), 1)
              ).getTime(),
            }
          : {
              ...fresh,
              ...(unservable.has(checked.failure.code) ? { providerStatus: 'error' } : {}),
              // Stored as a code; the domain view explains it for whoever can fix it.
              lastError: checked.failure.code,
              lastCheckedAt,
              nextCheckAt: Date.now() + 300_000,
            }
      // Every check, scheduled or not, queues or ends the domain's alert.
      const next = { ...checkedState, alert: domainAlertState(fresh, checkedState) }
      yield* repo.saveCheck(
        next,
        {
          outcome: next.lastError ? 'failed' : domainReady({ ...next, enabled: true }) ? 'ok' : 'pending',
          reason: next.lastError,
        },
        fresh.alert,
      )
      // Keep the default healthy when a domain starts, stops, or keeps serving after an earlier default-write miss.
      if (domainReady(next) || domainReady(fresh)) yield* repo.ensureDefault(fresh.organizationId)
      return next
    }),
  )
