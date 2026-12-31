import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { AnalyticsFilter } from './analytics.schema'
import { keepTimeZoneData } from './keep-time-zone-data'

export const analyticsQueryOptions = (organizationId: string, filter: AnalyticsFilter) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics', filter] as const,
    // The server caches summaries for a minute too.
    staleTime: 60_000,
    retryOnMount: false,
    // Keep the last report on screen while a changed filter loads.
    placeholderData: keepTimeZoneData(filter.tz, 3),
    queryFn: ({ signal }) =>
      unwrap(api.organizations({ organizationId }).analytics.get({ query: filter, fetch: { signal } })),
  })
export const recentClicksQueryOptions = (organizationId: string, linkId?: string) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics', 'recent', linkId ?? null] as const,
    // Visits arrive in Analytics Engine about a minute late; checking more often finds nothing new.
    refetchInterval: 60_000,
    retryOnMount: false,
    queryFn: ({ signal }) =>
      unwrap(
        api.organizations({ organizationId }).analytics.recent.get({ query: { linkId }, fetch: { signal } }),
      ),
  })
export const flowQueryOptions = (
  organizationId: string,
  filter: AnalyticsFilter,
  third: 'route' | 'country' | undefined,
) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics', 'flow', filter, third ?? null] as const,
    staleTime: 60_000,
    placeholderData: keepTimeZoneData(filter.tz, 4),
    queryFn: () =>
      unwrap(api.organizations({ organizationId }).analytics.flow.get({ query: { ...filter, third } })),
  })
export const compareQueryOptions = (
  organizationId: string,
  filter: AnalyticsFilter,
  span: { start: number; end: number },
) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics', 'compare', filter, span] as const,
    staleTime: 60_000,
    queryFn: () =>
      unwrap(
        api
          .organizations({ organizationId })
          .analytics.compare.get({ query: { ...filter, start: span.start, end: span.end } }),
      ),
  })
export const clickCountriesQueryOptions = (organizationId: string, filter: AnalyticsFilter) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics', 'countries', filter] as const,
    staleTime: 60_000,
    retryOnMount: false,
    placeholderData: keepTimeZoneData(filter.tz, 4),
    queryFn: ({ signal }) =>
      unwrap(
        api.organizations({ organizationId }).analytics.countries.get({ query: filter, fetch: { signal } }),
      ),
  })
export const routeSharesQueryOptions = (organizationId: string, linkId: string) =>
  queryOptions({
    queryKey: ['org', organizationId, 'analytics', 'routes', linkId] as const,
    staleTime: 60_000,
    queryFn: () => unwrap(api.organizations({ organizationId }).analytics.routes({ linkId }).get()),
  })
