import { useQuery } from '@tanstack/react-query'
import { useNow } from '@/components/ui/use-now'
import { sharedAnalyticsQueryOptions } from './shared-analytics.query'
import type { SharedAnalytics } from './shared-analytics'

export function useSharedAnalytics(token: string) {
  const query = useQuery(sharedAnalyticsQueryOptions(token))
  const now = useNow(1_000)
  let report: SharedAnalytics | { status: 'loading' } = query.data ?? { status: 'loading' }
  if (query.isError) report = { status: 'unavailable' }
  if (report.status === 'active' && report.expiresAt <= now) report = { status: 'expired' }
  return { report, isFetching: query.isFetching, refetch: query.refetch }
}
