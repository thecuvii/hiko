import { useMutation } from '@tanstack/react-query'
import { createInviteLink } from './create-invite-link'
import type { invitableRoles } from './permissions'
import { useOrganizationId } from './use-organization-id'

// Resolves to the shareable URL; the token lives in the fragment so it never reaches server logs.
export function useCreateInviteLink() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: async ({ role, days }: { role: (typeof invitableRoles)[number]; days: number }) =>
      `${location.origin}/invite#token=${(await createInviteLink(organizationId, role, days)).token}`,
    meta: { organizationId, invalidates: [], silent: true },
  })
}
