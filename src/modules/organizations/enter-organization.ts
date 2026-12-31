import type { QueryClient } from '@tanstack/react-query'
import type { RegisteredRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { refreshSession } from './refresh-session'

// The session remembers the active organization, so the next visit opens it again.
export async function enterOrganization(
  client: QueryClient,
  router: RegisteredRouter,
  organizationId: string,
) {
  await unwrapAuth(authClient.organization.setActive({ organizationId }), 'Could not open the organization.')
  await refreshSession(client, router)
  await router.navigate({ to: '/org/$orgId', params: { orgId: organizationId }, search: {} })
}
