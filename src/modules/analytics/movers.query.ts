import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { organizationStores } from '@/modules/sync/organization-stores'
import { viewerTimeZone } from './viewer-time-zone'

export const moversQueryOptions = (organizationId: string, timeZone = viewerTimeZone()) => {
  return queryOptions({
    queryKey: ['org', organizationId, 'analytics', 'movers', timeZone] as const,
    // The server's per-link series is cached for a minute.
    staleTime: 300_000,
    // A ranking only changes order when someone asks for it, never by itself.
    refetchOnWindowFocus: false,
    retryOnMount: false,
    queryFn: async ({ signal }) => {
      const { stats, ...result } = await unwrap(
        api
          .organizations({ organizationId })
          .analytics.movers.get({ query: { tz: timeZone }, fetch: { signal } }),
      )
      signal.throwIfAborted()
      organizationStores.get(organizationId)?.writeLinkStats(timeZone, stats)
      return result
    },
  })
}
