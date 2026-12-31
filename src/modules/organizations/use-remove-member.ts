import { useMutation } from '@tanstack/react-query'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { useOrganizationId } from './use-organization-id'

export function useRemoveMember(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: () =>
      unwrapAuth(
        authClient.organization.removeMember({ organizationId, memberIdOrEmail: id }),
        'Could not remove the member.',
      ),
    meta: { organizationId, invalidates: [], silent: true },
  })
}
