import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { domainKeys } from './domains.query'

// How an address would connect, as far as the instance's Cloudflare account can tell.
export const domainMethodQueryOptions = (organizationId: string, address: string) =>
  queryOptions({
    queryKey: [...domainKeys.all(organizationId), 'detect', address] as const,
    queryFn: ({ signal }) =>
      unwrap(
        api.organizations({ organizationId }).domains.detect.get({ query: { address }, fetch: { signal } }),
      ),
    enabled: address !== '',
    staleTime: 60_000,
    retry: false,
  })
