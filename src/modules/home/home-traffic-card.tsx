import { useMemo } from 'react'
import { formatDifference } from '@/components/charts/format-difference'
import { formatShare } from '@/components/charts/format-share'
import { DashboardCard } from '@/components/layout/dashboard-card'
import { DashboardNotice } from '@/components/layout/dashboard-notice'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { formatNumber } from '@/components/ui/format-number'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import type { AnalyticsBucket } from '@/modules/analytics/analytics.schema'
import { analyticsNotSetUp } from '@/modules/analytics/analytics-not-set-up'
import { analyticsThresholds } from '@/modules/analytics/analytics-thresholds'
import { bucketLabel } from '@/modules/analytics/bucket-label'
import { HomeTrafficCurve } from '@/modules/home/blocks/home-traffic-curve'
import { HomeTrafficFigure } from '@/modules/home/blocks/home-traffic-figure'
import { HomeTrafficSkeleton } from '@/modules/home/blocks/home-traffic-skeleton'
import { trafficAxis } from './traffic-axis'
import { trafficRanges } from './traffic-ranges'

type Range = (typeof trafficRanges)[number]['value']
type Totals = { visits: number; visitors: number }

// A whole percentage against the span before, colored for better or worse.
function change(value: number, previous: number) {
  const percent = Math.round(((value - previous) / previous) * 100)
  return {
    text: `${formatDifference(percent)}%`,
    tone: percent > 0 ? ('up' as const) : percent < 0 ? ('down' as const) : ('flat' as const),
  }
}

// The Traffic widget's card, drawn from what its data hooks return so its workbench can draw it from fixtures:
// whether clicks went up or down. The span's clicks are the headline with how they compare with the span before,
// and the clicks in each bucket take the room left, so a busy hour or day stands out where it happened. While
// neither span reaches the headline threshold a percentage of so few clicks would mislead, so the headline says
// so instead. Under the chart, the link that drew the most clicks.
export function HomeTrafficCard({
  range,
  onRangeChange,
  summary,
}: {
  range: Range
  onRangeChange: (range: Range) => void
  summary: {
    data?: {
      available: boolean
      bucket: AnalyticsBucket
      current: Totals
      previous: Totals | null
      series: { bucket: string; visits: number; visitors: number }[]
      previousSeries: number[] | null
      breakdowns: { linkId: readonly { label: string; visits: number }[] }
    }
    isPending: boolean
    error: unknown
    refetch?: () => unknown
  }
}) {
  const span = trafficRanges.find((option) => option.value === range) ?? trafficRanges[2]
  const { data, isPending, error, refetch } = summary
  const previous = data?.previous
  const threshold = analyticsThresholds.headlineChangeClicks
  const compared = data && previous && Math.max(data.current.visits, previous.visits) >= threshold
  const leader = data?.breakdowns.linkId[0]
  // The curve's points and axis, built once per summary rather than on every clock tick.
  const curve = useMemo(() => {
    if (!data) return null
    return {
      ...trafficAxis(
        data.series.map((row) => row.bucket),
        data.bucket,
      ),
      points: data.series.map((row, index) => ({
        key: row.bucket,
        label: bucketLabel(row.bucket, data.bucket, 'short'),
        visits: row.visits,
        previous: data.previousSeries?.[index] ?? null,
      })),
    }
  }, [data])
  return (
    <DashboardCard
      actions={
        <SegmentedControl
          aria-label="Span"
          options={trafficRanges}
          value={range}
          onValueChange={onRangeChange}
        />
      }
      busy={isPending}
    >
      {isPending ? (
        <>
          <VisuallyHidden role="status">Loading traffic</VisuallyHidden>
          <HomeTrafficSkeleton />
        </>
      ) : error ? (
        <DashboardNotice
          tone="error"
          title="Could not load traffic"
          action={
            refetch && (
              <Button variant="ghost" size="sm" onClick={() => void refetch()}>
                Try again
              </Button>
            )
          }
        >
          {errorMessage(error)}
        </DashboardNotice>
      ) : data?.available === false ? (
        <DashboardNotice title={analyticsNotSetUp}>Clicks show here once it is.</DashboardNotice>
      ) : !data || !curve ? null : data.current.visits === 0 ? (
        <DashboardNotice title={`No clicks in the ${span.heading.toLowerCase()}`}>
          Clicks on your links show here as they come in.
        </DashboardNotice>
      ) : (
        <>
          <HomeTrafficFigure
            clicks={formatNumber(data.current.visits)}
            change={
              compared && previous.visits > 0
                ? {
                    ...change(data.current.visits, previous.visits),
                    against: `vs. ${formatNumber(previous.visits)} in ${span.previous}`,
                  }
                : null
            }
            note={
              compared && previous.visits === 0
                ? `None in ${span.previous}`
                : previous && !compared
                  ? `Change shows once a span has ${threshold} clicks`
                  : null
            }
          />
          <HomeTrafficCurve
            bucket={data.bucket}
            previousLabel={span.previous}
            {...curve}
            leader={
              leader && leader.visits > 0
                ? { label: leader.label, share: formatShare(leader.visits, data.current.visits) }
                : undefined
            }
          />
        </>
      )}
    </DashboardCard>
  )
}
