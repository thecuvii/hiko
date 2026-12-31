import { useMutation } from '@tanstack/react-query'
import { pluralize } from '@/components/ui/pluralize'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { organizationStore } from '@/modules/sync/organization-store'
import { linkKeys } from '@/modules/links/links.query'
import { downloadLinks } from './download-links'
import { toLinkRowData } from './to-link-row-data'

// Downloads the selected links, which are already on screen, and reports a summary.
export function useExportSelectedLinks() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationKey: linkKeys.activity(organizationId),
    mutationFn: async ({ ids, format }: { ids: readonly string[]; format: 'csv' | 'json' }) => {
      const rows = ids.flatMap((id) => {
        const link = organizationStore(organizationId).links.get(id)
        return link ? [toLinkRowData(link)] : []
      })
      downloadLinks(rows, format)
      return `Exported ${pluralize(rows.length, 'link')}.`
    },
    // Reading changes nothing, so no queries refetch.
    meta: { success: true },
  })
}
