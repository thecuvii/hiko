import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { useSessionUser } from '@/modules/auth/use-session-user'
import { closeOrganizationStore } from '@/modules/sync/close-organization-store'
import { refreshSession } from './refresh-session'
import { useOrganizationId } from './use-organization-id'

export function useLeaveOrganization() {
  const organizationId = useOrganizationId()
  const userId = useSessionUser()?.id
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async () => {
      await unwrapAuth(authClient.organization.leave({ organizationId }), 'Could not leave the organization.')
      closeOrganizationStore(organizationId, userId)
      await refreshSession(client, router)
    },
    meta: { silent: true },
  })
}
