import type { CountryMapClick } from '@/components/charts/country-map'
import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { AnalyticsSelection } from './analytics.schema'
import { clickCountriesQueryOptions } from './analytics.query'
import { useViewerTimeZone } from './use-viewer-time-zone'

const none: readonly CountryMapClick[] = []

// Visits per country, for the map; none until they arrive or without analytics.
export function useClickCountries(selection: AnalyticsSelection) {
  const query = useQuery(
    clickCountriesQueryOptions(useOrganizationId(), { ...selection, tz: useViewerTimeZone() }),
  )
  return { countries: query.data?.countries ?? none, isPending: query.isPending }
}
