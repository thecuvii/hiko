import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { createLink } from './create-link'
import type { LinkInput } from './link.schema'
import { linkWrites } from './link-writes'

export function useCreateLink() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (input: LinkInput) => createLink(organizationId, input),
    meta: { organizationId, invalidates: linkWrites, silent: true },
  })
}
