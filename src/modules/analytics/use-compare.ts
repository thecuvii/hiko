import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { AnalyticsSelection } from './analytics.schema'
import { compareQueryOptions } from './analytics.query'
import { useViewerTimeZone } from './use-viewer-time-zone'

// What changed in a selected span against the same hours a week earlier; idle until a span is chosen.
export function useCompare(selection: AnalyticsSelection, span: { start: number; end: number } | null) {
  const query = useQuery({
    ...compareQueryOptions(
      useOrganizationId(),
      { ...selection, tz: useViewerTimeZone() },
      span ?? { start: 0, end: 0 },
    ),
    enabled: span !== null,
  })
  return {
    data: span ? query.data : undefined,
    isPending: span !== null && query.isPending,
    error: query.error,
  }
}
