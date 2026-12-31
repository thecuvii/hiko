import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { useSessionUser } from '@/modules/auth/use-session-user'
import type { Role } from './permissions'
import { refreshSession } from './refresh-session'
import { useOrganizationId } from './use-organization-id'

export function useChangeMemberRole(id: string) {
  const organizationId = useOrganizationId()
  const userId = useSessionUser()?.id
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: (role: Role) =>
      unwrapAuth(
        authClient.organization.updateMemberRole({ organizationId, memberId: id, role }),
        'Could not change the role.',
      ),
    // A self-role change also changes every permission read from the organization session.
    onSuccess: (member) => (member.userId === userId ? refreshSession(client, router) : undefined),
    meta: { organizationId, invalidates: [] },
  })
}
