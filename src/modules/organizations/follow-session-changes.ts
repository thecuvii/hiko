import { hashKey, type QueryClient } from '@tanstack/react-query'
import type { AnyRouter } from '@tanstack/react-router'
import { sessionQueryOptions } from './session.query'

// Route guards read the role and memberships from the session. When sync reports a changed role or membership
// and the session reads differently, the guards run again, so a page the person may no longer use closes.
// Structural sharing keeps an unchanged session the same object, so identical refreshes do nothing.
export function followSessionChanges(queryClient: QueryClient, router: AnyRouter) {
  const queryHash = hashKey(sessionQueryOptions().queryKey)
  let last: unknown
  return queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.query.queryHash !== queryHash) return
    const data = event.query.state.data
    if (data === undefined || data === last) return
    if (last !== undefined) void router.invalidate()
    last = data
  })
}
