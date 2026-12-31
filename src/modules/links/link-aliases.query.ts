import { queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { linkKeys } from './links.query'

export const linkAliasesQueryOptions = (organizationId: string, id: string) =>
  queryOptions({
    queryKey: [...linkKeys.all(organizationId), 'aliases', id] as const,
    // Keep failed initial reads local to the aliases popover until explicitly retried.
    retryOnMount: false,
    queryFn: ({ signal }) =>
      unwrap(api.organizations({ organizationId }).links({ id }).aliases.get({ fetch: { signal } })),
  })
