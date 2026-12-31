import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { refreshSession } from './refresh-session'
import { useOrganizationId } from './use-organization-id'

// The session carries organization names, so it reloads before the form settles.
export function useRenameOrganization() {
  const organizationId = useOrganizationId()
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async (name: string) => {
      await unwrapAuth(
        authClient.organization.update({ organizationId, data: { name } }),
        'Could not rename the organization.',
      )
      await refreshSession(client, router)
    },
    meta: { organizationId, invalidates: [], success: 'Organization name saved.', silent: true },
  })
}
