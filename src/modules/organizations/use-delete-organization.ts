import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useSessionUser } from '@/modules/auth/use-session-user'
import { closeOrganizationStore } from '@/modules/sync/close-organization-store'
import { deleteOrganization } from './delete-organization'
import { refreshSession } from './refresh-session'
import { useOrganizationId } from './use-organization-id'

export function useDeleteOrganization() {
  const organizationId = useOrganizationId()
  const userId = useSessionUser()?.id
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async () => {
      await deleteOrganization(organizationId)
      closeOrganizationStore(organizationId, userId)
      await refreshSession(client, router)
    },
    meta: { silent: true },
  })
}
