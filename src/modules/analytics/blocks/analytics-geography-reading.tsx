import * as stylex from '@stylexjs/stylex'
import { ChartReadingCard } from '@/components/charts/chart-reading-card'
import type { CountryMapReading } from '@/components/charts/country-map'
import { formatShare } from '@/components/charts/format-share'
import { dimensionLabel } from '@/modules/analytics/dimension-label'
import { AnalyticsDimensionIcon } from './analytics-dimension-icon'

// The read country's card on the map, in the charts' reading card: its flag and name, then its clicks with
// their share of all clicks. Shown while the country has `visits`, tracking the pointer on map hover and
// gliding between countries on list hover.
export function AnalyticsGeographyReading({
  reading,
  visits,
  total,
}: {
  reading: CountryMapReading | null
  visits: number | undefined
  total: number
}) {
  return (
    <ChartReadingCard
      open={reading !== null && visits !== undefined}
      x={reading?.x ?? 0}
      y={reading?.y ?? 0}
      glide={reading?.glide ?? false}
      title={
        reading && (
          <>
            <AnalyticsDimensionIcon dimension="country" value={reading.country} xstyle={styles.flag} />
            {dimensionLabel('country', reading.country)}
          </>
        )
      }
      rows={
        visits === undefined
          ? []
          : [{ key: 'clicks', label: 'Clicks', value: visits, aside: formatShare(visits, total) }]
      }
    />
  )
}

const styles = stylex.create({
  // The flag at the title's line height.
  flag: { width: 16, height: 16, fontSize: 14 },
})
