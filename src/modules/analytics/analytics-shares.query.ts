import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const analyticsSharesQueryOptions = (organizationId: string) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics-shares'] as const,
    staleTime: 0,
    queryFn: ({ signal }) =>
      unwrap(api.organizations({ organizationId }).analytics.shares.get({ fetch: { signal } })),
  })
