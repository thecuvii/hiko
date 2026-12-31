import { useParams } from '@tanstack/react-router'

// Entity hooks act on the organization in the URL, which the workspace layout has already authorized.
export function useOrganizationId() {
  return useParams({ from: '/org/$orgId', select: (params) => params.orgId })
}
