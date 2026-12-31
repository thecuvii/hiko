import { queryOptions } from '@tanstack/react-query'
import { fetchSharedAnalytics } from './fetch-shared-analytics'

export const sharedAnalyticsQueryOptions = (token: string) =>
  queryOptions({
    queryKey: ['shared-analytics', token] as const,
    queryFn: ({ signal }) => fetchSharedAnalytics(token, signal),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
    refetchInterval: 15_000,
  })
