import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { TimeSeriesSkeleton } from '@/components/charts/time-series-skeleton'
import { timeSeriesLayout } from '@/components/charts/time-series-layout'
import { Text } from '@/components/ui/text'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { AnalyticsTrendHeader } from './analytics-trend-header'
import { AnalyticsPreviewStatePicker, type AnalyticsPreviewState } from './analytics-preview-state-picker'
import { AnalyticsChart } from './analytics-chart'
import { sampleAnalytics } from './sample-analytics'

const comparisons = [
  { value: 'full', label: 'Previous span' },
  { value: 'absent', label: 'Absent' },
  { value: 'unretained', label: 'Not retained' },
  { value: 'zero', label: 'Zero' },
  { value: 'misaligned', label: 'Misaligned' },
  { value: 'invalid', label: 'Invalid values' },
] as const
type Comparison = (typeof comparisons)[number]['value']

export default function AnalyticsChartPreview() {
  const [state, setState] = useState<AnalyticsPreviewState>('full')
  const [comparison, setComparison] = useState<Comparison>('full')
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [bots, setBots] = useState(false)
  const series =
    state === 'few'
      ? sampleAnalytics.series.slice(0, 1)
      : state === 'empty'
        ? sampleAnalytics.series.map((row) => ({ ...row, visits: 0, visitors: 0 }))
        : sampleAnalytics.series
  return (
    <div {...stylex.props(styles.stack)}>
      <AnalyticsPreviewStatePicker value={state} onChange={setState} />
      <SegmentedControl
        aria-label="Comparison data"
        options={comparisons}
        value={comparison}
        onValueChange={setComparison}
        xstyle={styles.controls}
      />
      <Card render={<section aria-label="Trend preview" />}>
        <AnalyticsTrendHeader
          description="Times in Asia/Shanghai. Drag to select a stretch of up to 7 days. 24 bot clicks excluded."
          bots={bots}
          disabled={state === 'loading' || state === 'error' || state === 'unavailable'}
          pending={state === 'loading' || state === 'error' || state === 'unavailable'}
          onBotsChange={setBots}
          view={view}
          onViewChange={setView}
        />
        {state === 'loading' ? (
          <TimeSeriesSkeleton />
        ) : state === 'error' || state === 'unavailable' ? (
          <div {...stylex.props(styles.message(timeSeriesLayout.chartHeight))}>
            <Text size="sm">
              {state === 'error' ? 'Could not load trend. Try again.' : 'Analytics is not set up'}
            </Text>
          </div>
        ) : (
          <AnalyticsChart
            series={series}
            previousSeries={comparisonValues(
              comparison,
              series.map((row, index) => Math.round(row.visits * (1.12 + 0.2 * Math.sin(index)))),
            )}
            previousLabel="in the 14 days before"
            bucket="day"
            view={view}
          />
        )}
      </Card>
    </div>
  )
}

function comparisonValues(state: Comparison, values: number[]) {
  switch (state) {
    case 'absent':
      return undefined
    case 'unretained':
      return null
    case 'zero':
      return values.map(() => 0)
    case 'misaligned':
      return values.slice(1)
    case 'invalid':
      return values.map((value, index) => (index === 0 ? Number.NaN : index === 1 ? -1 : value))
    default:
      return values
  }
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
  controls: { flexWrap: 'wrap', maxWidth: '100%', boxSizing: 'border-box' },
  message: (height: number) => ({ height }),
})
