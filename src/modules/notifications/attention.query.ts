import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { linkKeys } from '@/modules/links/links.query'

export const attentionQueryOptions = (organizationId: string) =>
  queryOptions({
    // Under the links key, so any link change refreshes it.
    queryKey: [...linkKeys.all(organizationId), 'attention'] as const,
    retryOnMount: false,
    // The inbox stays mounted on every page; focus alone should not reread it.
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    queryFn: ({ signal }) =>
      unwrap(api.organizations({ organizationId }).attention.get({ fetch: { signal } })),
  })
