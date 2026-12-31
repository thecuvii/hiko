import type { QueryClient } from '@tanstack/react-query'
import {
  analyticsQueryOptions,
  clickCountriesQueryOptions,
  recentClicksQueryOptions,
} from '@/modules/analytics/analytics.query'
import { moversQueryOptions } from '@/modules/analytics/movers.query'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import { linksQueryOptions } from '@/modules/links/links.query'
import { hasPermission } from '@/modules/organizations/has-permission'
import { lastWeek } from './last-week'
import { recentLinksFilter } from './recent-links-filter'

// Start Home's reads without holding the page; each widget shows its own loading state until its read settles.
export function prefetchHome(queryClient: QueryClient, organizationId: string, role: string) {
  void queryClient.prefetchQuery(linksQueryOptions(organizationId, recentLinksFilter))
  if (!hasPermission(role, 'analytics:read')) return
  const filter = { ...lastWeek, tz: viewerTimeZone() }
  void queryClient.prefetchQuery(analyticsQueryOptions(organizationId, filter))
  void queryClient.prefetchQuery(moversQueryOptions(organizationId))
  void queryClient.prefetchQuery(recentClicksQueryOptions(organizationId))
  void queryClient.prefetchQuery(clickCountriesQueryOptions(organizationId, filter))
}
