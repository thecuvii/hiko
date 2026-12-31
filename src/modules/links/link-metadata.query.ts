import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { linkKeys } from './links.query'

// Never fetched automatically: scraping requests the destination and counts against a shared limit.
export const linkMetadataQueryOptions = (organizationId: string, destination: string) =>
  queryOptions({
    queryKey: [...linkKeys.all(organizationId), 'metadata', destination] as const,
    queryFn: ({ signal }) =>
      unwrap(
        api.organizations({ organizationId })['link-metadata'].post({ destination }, { fetch: { signal } }),
      ),
    enabled: false,
    gcTime: 300_000,
    retry: false,
  })
