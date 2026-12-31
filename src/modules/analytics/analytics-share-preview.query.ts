import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { AnalyticsFilter } from './analytics.schema'

export const analyticsSharePreviewQueryOptions = (organizationId: string, filter: AnalyticsFilter) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics-share-preview', filter] as const,
    staleTime: 0,
    queryFn: () => unwrap(api.organizations({ organizationId }).analytics.shares.preview.post(filter)),
  })
