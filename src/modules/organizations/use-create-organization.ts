import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { enterOrganization } from './enter-organization'
import { newOrganizationSlug } from './new-organization-slug'

// Creates the organization and switches into it.
export function useCreateOrganization() {
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async (name: string) => {
      const created = await unwrapAuth(
        authClient.organization.create({ name, slug: newOrganizationSlug() }),
        'Could not create the organization.',
      )
      await enterOrganization(client, router, created.id)
    },
    meta: { silent: true },
  })
}
