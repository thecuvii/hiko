import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { organizationStores } from '@/modules/sync/organization-stores'
import type { LinkFilter } from './link.schema'
import { linkApiQuery } from './link-api-query'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import { keepTimeZoneData } from '@/modules/analytics/keep-time-zone-data'

export const linkKeys = {
  all: (organizationId: string) => ['org', organizationId, 'links'] as const,
  // Mutations whose outcome is reported on the links page.
  activity: (organizationId: string) => ['org', organizationId, 'links', 'activity'] as const,
}
// Counts for the links on screen, refreshed in place; never their order. Sync keeps the records current.
export const liveLinksQueryOptions = (
  organizationId: string,
  filter: LinkFilter,
  ids: readonly string[],
  timeZone = viewerTimeZone(),
) =>
  queryOptions({
    queryKey: [...linkKeys.all(organizationId), 'live', filter, ids, timeZone] as const,
    queryFn: async ({ signal }) => {
      const { stats, ...result } = await unwrap(
        api.organizations({ organizationId }).links.live.get({
          query: { ...linkApiQuery(filter), tz: timeZone, ids: ids.join(',') },
          fetch: { signal },
        }),
      )
      signal.throwIfAborted()
      organizationStores.get(organizationId)?.writeLinkStats(timeZone, stats)
      return result
    },
    // The list response already carries fresh counts, so the first refresh waits a full interval, unless the
    // counts were still being computed.
    staleTime: 60_000,
    refetchInterval: (query) => (query.state.data?.counting ? 3_000 : 60_000),
  })
export const linksQueryOptions = (
  organizationId: string,
  filter: LinkFilter,
  timeZone = viewerTimeZone(),
) => {
  return queryOptions({
    queryKey: [...linkKeys.all(organizationId), 'list', filter, timeZone] as const,
    // Keep the current page visible while a new filter loads.
    placeholderData: keepTimeZoneData(timeZone, 5),
    // Rows never move by themselves: the order is fetched again only when asked for or after a change.
    refetchOnWindowFocus: false,
    retryOnMount: false,
    queryFn: async ({ signal, client }) => {
      const result = await unwrap(
        api.organizations({ organizationId }).links.get({
          query: { ...linkApiQuery(filter), tz: timeZone },
          fetch: { signal },
        }),
      )
      signal.throwIfAborted()
      organizationStores.get(organizationId)?.writeLinkStats(timeZone, result.stats)
      client.setQueryData(liveLinksQueryOptions(organizationId, filter, result.ids, timeZone).queryKey, {
        clicks: result.clicks,
        counting: result.counting,
      })
      return result
    },
    // Counts still being computed arrive shortly; the click-based order was already ranked, so it holds.
    refetchInterval: (query) => (query.state.data?.counting ? 3_000 : false),
  })
}
export const linkFacetsQueryOptions = (organizationId: string) =>
  queryOptions({
    queryKey: [...linkKeys.all(organizationId), 'facets'] as const,
    queryFn: ({ signal }) =>
      unwrap(api.organizations({ organizationId }).links.facets.get({ fetch: { signal } })),
    staleTime: 30_000,
  })
