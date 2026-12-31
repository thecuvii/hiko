import { useMutation, useQueryClient } from '@tanstack/react-query'
import { analyticsSharesQueryOptions } from './analytics-shares.query'
import { revokeAnalyticsShare } from './revoke-analytics-share'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'

export function useRevokeAnalyticsShare() {
  const organizationId = useOrganizationId()
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => revokeAnalyticsShare(organizationId, id),
    // Keep the action pending until the list reflects the server's access state.
    onSuccess: () =>
      client.invalidateQueries({ queryKey: analyticsSharesQueryOptions(organizationId).queryKey }),
    meta: { organizationId, invalidates: [], success: 'Share revoked', silent: true },
  })
}
