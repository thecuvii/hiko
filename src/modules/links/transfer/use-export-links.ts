import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { LinkFilter } from '@/modules/links/link.schema'
import { linkKeys } from '@/modules/links/links.query'
import { exportLinks } from './export-links'
import { downloadLinks } from './download-links'
import { pluralize } from '@/components/ui/pluralize'

// Downloads the links matching a filter and reports a summary.
export function useExportLinks(filter: LinkFilter) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationKey: linkKeys.activity(organizationId),
    mutationFn: async (format: 'csv' | 'json') => {
      const { links, nextCursor } = await exportLinks(organizationId, filter)
      let cursor = nextCursor
      while (cursor) {
        const next = await exportLinks(organizationId, filter, cursor)
        links.push(...next.links)
        cursor = next.nextCursor
      }
      downloadLinks(links, format)
      return `Exported ${pluralize(links.length, 'link')}.`
    },
    // Reading changes nothing, so no queries refetch.
    meta: { success: true },
  })
}
