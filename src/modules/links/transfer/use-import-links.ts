import { useMutation } from '@tanstack/react-query'
import { pluralize } from '@/components/ui/pluralize'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { bulkSummary } from '@/modules/links/bulk-summary'
import { linkWrites } from '@/modules/links/link-writes'
import { linkKeys } from '@/modules/links/links.query'
import { importLinks } from './import-links'

// Checks the rows chosen in the preview again, with their fixes, across the whole file, and imports them
// only when every one still passes; a partial import still refreshes the list. Each row keeps its number in
// the file for messages.
export function useImportLinks() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationKey: linkKeys.activity(organizationId),
    mutationFn: async (rows: ReadonlyArray<{ row: number; data: Record<string, unknown> }>) => {
      const data = rows.map((item) => item.data)
      const failed = (await importLinks(organizationId, data, true)).flatMap((result) =>
        result.ok ? [] : [`Row ${rows[result.row - 1]?.row}: ${result.error}`],
      )
      if (failed.length)
        throw new Error(
          `Nothing was imported. ${pluralize(failed.length, 'row')} no longer ${failed.length === 1 ? 'passes' : 'pass'} the check. ${failed.slice(0, 3).join(' ')}`,
        )
      return bulkSummary('Imported', await importLinks(organizationId, data, false))
    },
    meta: { organizationId, invalidates: linkWrites, success: true },
  })
}
