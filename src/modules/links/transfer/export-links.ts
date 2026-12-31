import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { LinkFilter } from '@/modules/links/link.schema'
import { linkApiQuery } from '@/modules/links/link-api-query'

export const exportLinks = (organizationId: string, filter: LinkFilter, cursor?: string) =>
  unwrap(
    api.organizations({ organizationId }).links.export.get({ query: { ...linkApiQuery(filter), cursor } }),
  )
