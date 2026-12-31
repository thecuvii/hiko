import { Effect } from 'effect'
import { startOfDay, subDays } from 'date-fns'
import { tz } from '@date-fns/tz'
import { authorize } from '@/modules/auth/authorize.server'
import { requireTimeZone } from '@/server/require-time-zone'
import { DomainRepository } from './domain.repository.server'
import type { DomainCheckCount } from './domain.repository.server'
import { DomainProvider } from './domain-provider.server'
import { domainCheckDays } from './domain-check-days'
import { domainView } from './domain-view'

// Check history reads as calendar days in the viewer's time zone.
export const listDomains = (config: { cnameTarget: string; workerName: string }, timeZone: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('domains:read')
    yield* requireTimeZone(timeZone)
    const repo = yield* DomainRepository
    const now = Date.now()
    const zone = { in: tz(timeZone) }
    const [records, usage, counts, failingSince] = yield* Effect.all([
      repo.list(actor.organizationId),
      repo.usage(actor.organizationId),
      repo.checkDays(actor.organizationId, startOfDay(subDays(now, 29, zone), zone).getTime()),
      repo.failingSince(actor.organizationId),
    ])
    const checks = new Map<string, DomainCheckCount[]>()
    for (const count of counts) checks.set(count.domainId, [...(checks.get(count.domainId) ?? []), count])
    return {
      items: records.map((record) => ({
        ...domainView(record, usage.get(record.id)?.links ?? 0, config),
        activeLinkCount: usage.get(record.id)?.active ?? 0,
        checks: domainCheckDays(checks.get(record.id) ?? [], record.createdAt, now, timeZone),
        failingSince: failingSince.get(record.id) ?? null,
      })),
      available: (yield* DomainProvider).available,
    }
  })
