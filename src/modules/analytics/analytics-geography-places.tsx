import type { CountryMapClick } from '@/components/charts/country-map'
import { errorMessage } from '@/components/ui/error-message'
import { Text } from '@/components/ui/text'
import { analyticsNotSetUp } from './analytics-not-set-up'
import { AnalyticsGeographyPanel } from '@/modules/analytics/blocks/analytics-geography-panel'

// Where clicks came from, drawn from what the summary and the visits per country return: a map shading every
// country by its clicks beside the top five countries with their shares and the rest as Other. The map shows
// where clicks came from at any volume; the list carries the numbers. `span` names the period in a sentence,
// such as "7 days".
export function AnalyticsGeographyPlaces({
  summary: { data, isPending, error },
  clicks,
  span,
}: {
  summary: {
    data?: {
      available: boolean
      current: { visits: number }
      breakdowns: { country: readonly { value: string; label: string; visits: number }[] }
    }
    isPending: boolean
    error: unknown
  }
  clicks: readonly CountryMapClick[]
  span: string
}) {
  return (
    <AnalyticsGeographyPanel
      clicks={clicks}
      countries={(data?.breakdowns.country ?? []).slice(0, 5).map((item) => ({
        key: item.value,
        label: item.label,
        value: item.visits,
      }))}
      total={data?.current.visits ?? 0}
      loading={isPending}
      message={
        error ? (
          <Text size="sm">{errorMessage(error)}</Text>
        ) : data && !data.available ? (
          <Text size="sm">{analyticsNotSetUp}</Text>
        ) : undefined
      }
      empty={<Text size="sm">No clicks in {span}</Text>}
    />
  )
}
