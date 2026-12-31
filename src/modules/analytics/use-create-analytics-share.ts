import { useMutation, useQueryClient } from '@tanstack/react-query'
import { analyticsSharesQueryOptions } from './analytics-shares.query'
import { createAnalyticsShare } from './create-analytics-share'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { AnalyticsShareInput } from './analytics-share-input.schema'

export function useCreateAnalyticsShare() {
  const organizationId = useOrganizationId()
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: typeof AnalyticsShareInput.Type) => createAnalyticsShare(organizationId, input),
    // Keep the action pending until the list reflects the server's access state.
    onSuccess: () =>
      client.invalidateQueries({ queryKey: analyticsSharesQueryOptions(organizationId).queryKey }),
    meta: {
      organizationId,
      invalidates: [],
      success: 'Read-only share created',
      silent: true,
    },
  })
}
