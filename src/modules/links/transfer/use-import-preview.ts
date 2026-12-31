import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { importLinks } from './import-links'

// Checks every mapped row without importing anything.
export function useImportPreview() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (rows: Array<Record<string, unknown>>) => importLinks(organizationId, rows, true),
    meta: { silent: true },
  })
}
