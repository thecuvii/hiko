import { useQuery } from '@tanstack/react-query'
import { useRouteContext } from '@tanstack/react-router'
import { sessionQueryOptions } from './session.query'
import { useOrganizationId } from './use-organization-id'

// The workspace layout only renders for members; the session keeps the name and role current, and the
// layout's guard covers the moment between a membership ending and the session reading so.
export function useCurrentOrganization() {
  const id = useOrganizationId()
  const guarded = useRouteContext({ from: '/org/$orgId', select: (context) => context.organization })
  const current = useQuery({
    ...sessionQueryOptions(),
    select: (session) => session?.organizations.find((item) => item.id === id),
  }).data
  return current ?? guarded
}
