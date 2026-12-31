import { RelativeTime } from '@/components/ui/relative-time'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { CountryFlag } from '@/components/ui/country-flag'
import { Skeleton } from '@/components/ui/skeleton'
import { analytics } from '@/modules/analytics/analytics'
import type { AnalyticsSelection } from '@/modules/analytics/analytics.schema'
import { AnalyticsStat } from '@/modules/analytics/blocks/analytics-stat'
import { AnalyticsStatComparison } from '@/modules/analytics/blocks/analytics-stat-comparison'
import { AnalyticsStatComparisonText } from '@/modules/analytics/blocks/analytics-stat-comparison-text'
import { AnalyticsStatLabel } from '@/modules/analytics/blocks/analytics-stat-label'
import { AnalyticsStatLiveline } from '@/modules/analytics/blocks/analytics-stat-liveline'
import { AnalyticsStatValue } from '@/modules/analytics/blocks/analytics-stat-value'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import { LinkVisitIdentity } from '@/modules/links/blocks/link-visit-identity'
import { bucketLabel } from '@/modules/analytics/bucket-label'
import { visitDevice } from './visit-device'

// When a person last clicked the link, beside its headline numbers: the latest visit's time and where it came
// from, or, when the latest visits reach back less far than the range, the last period of the range with
// clicks, so it never says none beside a count of clicks. Its liveline marks that period on the range's clicks.
export function LinkLastClick({ id, selection }: { id: string; selection: AnalyticsSelection }) {
  const { data: recent, isPending, error } = analytics.useRecentClicks(id)
  const [latest] = recent?.items ?? []
  const { data } = analytics.useSummary(selection)
  const series = data?.available ? data.series : []
  const lastActive = series.reduce((found, row, index) => (row.visits > 0 ? index : found), -1)
  const period = series[lastActive]
  return (
    <AnalyticsStat aria-busy={isPending}>
      <AnalyticsStatLabel icon={<ExpiryIcon />}>Last click</AnalyticsStatLabel>
      <AnalyticsStatValue>
        {latest ? (
          <RelativeTime value={latest.at} />
        ) : isPending ? (
          <Skeleton width={96} height={28} />
        ) : period && data ? (
          bucketLabel(period.bucket, data.bucket, 'short')
        ) : error || recent?.available === false ? (
          'Unavailable'
        ) : (
          'None'
        )}
      </AnalyticsStatValue>
      {latest && (
        <AnalyticsStatComparison>
          <AnalyticsStatComparisonText title={`${latest.country}, ${visitDevice(latest)}`}>
            <LinkVisitIdentity icon={<CountryFlag code={latest.countryCode} />}>
              {latest.country}
            </LinkVisitIdentity>
            {', '}
            <LinkVisitIdentity
              icon={
                <AnalyticsDimensionIcon
                  dimension={latest.os ? 'os' : 'device'}
                  value={latest.os || latest.device}
                />
              }
            >
              {visitDevice(latest)}
            </LinkVisitIdentity>
          </AnalyticsStatComparisonText>
        </AnalyticsStatComparison>
      )}
      <AnalyticsStatLiveline
        values={series.map((row) => row.visits)}
        at={lastActive === -1 ? undefined : lastActive}
      />
    </AnalyticsStat>
  )
}
