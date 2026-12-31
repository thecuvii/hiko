import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AnalyticsSelection } from '@/modules/analytics/analytics.schema'
import { compareQueryOptions } from '@/modules/analytics/analytics.query'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'

type Request = { selection: AnalyticsSelection; span: { start: number; end: number } }

// One sentence about the compare table, written only when asked; it cites table rows by number.
export function useSummarizeCompare() {
  const organizationId = useOrganizationId()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: ({ selection, span, timeZone }: Request & { timeZone: string }) =>
      unwrap(
        api
          .organizations({ organizationId })
          .assistant.summarize.post({ ...selection, tz: timeZone, ...span }),
      ),
    onSuccess: async (result, { selection, span, timeZone }) => {
      const options = compareQueryOptions(organizationId, { ...selection, tz: timeZone }, span)
      // A GET started before the summary must not overwrite the table with an older snapshot afterward.
      await queryClient.cancelQueries({ queryKey: options.queryKey, exact: true })
      queryClient.setQueryData(options.queryKey, result.compare)
    },
    meta: { silent: true },
  })
  return {
    summarize: (request: Request) => mutation.mutate({ ...request, timeZone: viewerTimeZone() }),
    summary: mutation.data,
    // What the summary was written for, so a stale one is never shown beside a different table.
    variables: mutation.variables
      ? { selection: mutation.variables.selection, span: mutation.variables.span }
      : undefined,
    pending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  }
}
