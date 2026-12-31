import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import { domainKeys } from './domains.query'

// Clicks per day for each domain over the last 7 days. The server caches the series for a minute.
export const domainTrafficQueryOptions = (organizationId: string, timeZone = viewerTimeZone()) =>
  queryOptions({
    queryKey: [...domainKeys.all(organizationId), 'traffic', timeZone] as const,
    queryFn: ({ signal }) =>
      unwrap(
        api
          .organizations({ organizationId })
          .domains.traffic.get({ query: { tz: timeZone }, fetch: { signal } }),
      ),
    staleTime: 60_000,
  })
