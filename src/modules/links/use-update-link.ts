import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { LinkInput } from './link.schema'
import { linkWrites } from './link-writes'
import { updateLink } from './update-link'

// The version guards against overwriting an edit made elsewhere since the form opened.
export function useUpdateLink(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: ({ input, version }: { input: LinkInput; version: number }) =>
      updateLink(organizationId, id, input, version),
    meta: { organizationId, invalidates: linkWrites, silent: true },
  })
}
