import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { LiveAnalyticsSelection } from './live-analytics-selection'

export const liveAnalyticsQueryOptions = (organizationId: string, selection: LiveAnalyticsSelection) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics', 'live', selection] as const,
    staleTime: 20_000,
    queryFn: () => unwrap(api.organizations({ organizationId }).analytics.live.get({ query: selection })),
  })
