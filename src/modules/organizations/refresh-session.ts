import type { QueryClient } from '@tanstack/react-query'
import type { RegisteredRouter } from '@tanstack/react-router'
import { sessionQueryOptions } from './session.query'

// Identity and membership changes reload the session through the router, whose guards leave pages access was lost to.
export async function refreshSession(client: QueryClient, router: RegisteredRouter) {
  await client.invalidateQueries({ queryKey: sessionQueryOptions().queryKey, refetchType: 'none' })
  await router.invalidate()
}
