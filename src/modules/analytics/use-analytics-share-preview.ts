import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { analyticsSharePreviewQueryOptions } from './analytics-share-preview.query'
import type { AnalyticsFilter } from './analytics.schema'

export function useAnalyticsSharePreview(filter: AnalyticsFilter) {
  return useQuery(analyticsSharePreviewQueryOptions(useOrganizationId(), filter))
}
