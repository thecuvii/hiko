import { Effect } from 'effect'
import { LinkRepository } from '@/modules/links/link.repository.server'
import type { LinkFilter } from '@/modules/links/link.schema'
import { Analytics } from './analytics.service.server'

// Human visits per day in the time zone over the last 30 days (oldest first), summed over every link the
// filter matches. Null when analytics are not available.
export const filteredLinkClicks = (org: string, filter: LinkFilter, timeZone: string) =>
  Effect.gen(function* () {
    const series = yield* (yield* Analytics).daily(org, timeZone)
    if (!series) return null
    const ids = yield* (yield* LinkRepository).matchingIds(org, filter)
    const daily = Array.from({ length: 30 }, () => 0)
    for (const id of ids) series[id]?.forEach((visits, index) => (daily[index] += visits))
    return { total: daily.reduce((sum, visits) => sum + visits, 0), daily }
  })
