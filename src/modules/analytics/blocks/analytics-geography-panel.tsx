import { useState, type ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { ChartTable } from '@/components/charts/chart-table'
import type { CountryMapClick } from '@/components/charts/country-map'
import { formatShare } from '@/components/charts/format-share'
import { LazyCountryMap } from '@/components/charts/lazy-country-map'
import { formatNumber } from '@/components/ui/format-number'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { dimensionLabel } from '@/modules/analytics/dimension-label'
import { visuallyHidden } from '@/styles/visually-hidden'
import { AnalyticsBreakdownItem } from './analytics-breakdown-item'
import { AnalyticsBreakdownLabel } from './analytics-breakdown-label'
import { AnalyticsBreakdownList } from './analytics-breakdown-list'
import { AnalyticsBreakdownSkeleton } from './analytics-breakdown-skeleton'
import { AnalyticsBreakdownValue } from './analytics-breakdown-value'
import { AnalyticsDimensionIcon } from './analytics-dimension-icon'
import { AnalyticsGeographyBody } from './analytics-geography-body'
import { AnalyticsGeographyMapPlaceholder } from './analytics-geography-map-placeholder'
import { AnalyticsGeographyReading } from './analytics-geography-reading'

// Where's places on a map beside the top countries in rank order, each with its share of all clicks, and the
// rest as Other. The map shades every country by its clicks. Hovering a country in the list outlines it,
// shows its reading card on the map and fades the other rows back; hovering one on the map outlines it, reads
// out its clicks and share beside the pointer and, when it is listed, fades the other rows back too; a hidden
// table gives assistive technology every country's reading. A message, such as an error or analytics not
// being set up, or `empty` take the countries' place. The map draws whatever the state, as its land needs no
// data: bare while loading, and with a message, shading nothing the list does not show.
export function AnalyticsGeographyPanel({
  clicks,
  countries,
  total,
  loading = false,
  message,
  empty,
}: {
  // Visits per country with clicks, which the map shades.
  clicks: readonly CountryMapClick[]
  countries: ReadonlyArray<{ key: string; label: string; value: number }>
  total: number
  loading?: boolean
  message?: ReactNode
  empty: ReactNode
}) {
  const [preview, setPreview] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const pointed = preview ?? hovered
  const listed = countries.some((country) => country.key === pointed)
  const most = Math.max(1, ...countries.map((country) => country.value))
  const rest = total - countries.reduce((sum, country) => sum + country.value, 0)
  return (
    <AnalyticsGeographyBody
      map={
        <LazyCountryMap
          clicks={message ? [] : clicks}
          activeCountries={pointed ? [pointed] : []}
          readingCountry={message ? null : preview}
          onCountryHover={setHovered}
          renderReading={(reading) => (
            <AnalyticsGeographyReading
              reading={reading}
              visits={
                reading
                  ? (clicks.find((row) => row.country === reading.country)?.visits ??
                    countries.find((row) => row.key === reading.country)?.value)
                  : undefined
              }
              total={total}
            />
          )}
          fallback={<AnalyticsGeographyMapPlaceholder />}
        />
      }
    >
      {message ??
        (loading ? (
          <>
            <VisuallyHidden role="status">Loading clicks by country</VisuallyHidden>
            <AnalyticsBreakdownSkeleton rows={6} />
          </>
        ) : countries.length > 0 ? (
          <>
            {/* The list, not each row, ends the preview, so passing over the gaps between rows keeps the map still. */}
            <AnalyticsBreakdownList aria-label="Clicks by country" onPointerLeave={() => setPreview(null)}>
              {countries.map((country) => (
                <AnalyticsBreakdownItem
                  key={country.key}
                  share={country.value / most}
                  muted={listed && country.key !== pointed}
                  onPointerEnter={() => setPreview(country.key)}
                >
                  <AnalyticsBreakdownLabel
                    icon={<AnalyticsDimensionIcon dimension="country" value={country.key} />}
                  >
                    {country.label}
                  </AnalyticsBreakdownLabel>
                  <AnalyticsBreakdownValue>{formatShare(country.value, total)}</AnalyticsBreakdownValue>
                </AnalyticsBreakdownItem>
              ))}
              {rest > 0 && (
                <AnalyticsBreakdownItem share={0} muted={listed} onPointerEnter={() => setPreview(null)}>
                  <AnalyticsBreakdownLabel>Other</AnalyticsBreakdownLabel>
                  <AnalyticsBreakdownValue>{formatShare(rest, total)}</AnalyticsBreakdownValue>
                </AnalyticsBreakdownItem>
              )}
            </AnalyticsBreakdownList>
            {/* What the map reads out on hover, for assistive technology: every country's clicks and share. */}
            <div {...stylex.props(visuallyHidden.root)}>
              <ChartTable
                caption="Clicks for every country"
                columns={[
                  { label: 'Country' },
                  { label: 'Clicks', numeric: true },
                  { label: 'Share', numeric: true },
                ]}
                rows={[...clicks]
                  .sort((a, b) => b.visits - a.visits)
                  .map((row) => ({
                    key: row.country,
                    cells: [
                      dimensionLabel('country', row.country),
                      formatNumber(row.visits),
                      formatShare(row.visits, total),
                    ],
                  }))}
              />
            </div>
          </>
        ) : (
          empty
        ))}
    </AnalyticsGeographyBody>
  )
}
