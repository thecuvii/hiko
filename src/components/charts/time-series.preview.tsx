import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Text } from '@/components/ui/text'
import type { TimeSeriesRange } from './time-series'
import { TimeSeries } from './time-series'
import { ChangeList } from './change-list'

const values = [120, 180, 160, 240, 610, 980, 720, 410, 300, 280, 260, 340, 290, 310]
const points = values.map((value, index) => {
  const day = new Date(Date.UTC(2026, 8, 19 + index))
  return {
    key: day.toISOString().slice(0, 10),
    label: day.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }),
    shortLabel: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
    value,
    secondary: Math.round(value * 0.7),
  }
})
// A new link's week: every click on one day, none on the others.
const sparse = points.slice(-7).map((point, index) => ({
  ...point,
  value: index === 3 ? 8 : 0,
  secondary: index === 3 ? 6 : 0,
}))
const markers = [
  { key: points[3].key, label: '09:12 You changed the destination' },
  { key: points[9].key, label: '14:40 You added a JP rule' },
  { key: points[9].key, label: '16:05 You paused the JP rule' },
]
const views = [
  { value: 'chart', label: 'Chart' },
  { value: 'table', label: 'Table' },
] as const

// A busy fortnight with lettered changes listed beside it and a range to select, a sparse week, and a week without clicks.
export default function TimeSeriesPreview() {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [selection, setSelection] = useState<TimeSeriesRange | null>(null)
  return (
    <div {...stylex.props(styles.stack)}>
      <SegmentedControl aria-label="View" options={views} value={view} onValueChange={setView} />
      <Card xstyle={styles.card}>
        <TimeSeries
          label="Clicks per day"
          unit="clicks"
          secondaryUnit="visitors"
          comparison={{
            label: 'in the 14 days before',
            values: values.map((value, index) => Math.round(value * (1.12 + 0.2 * Math.sin(index)))),
          }}
          points={points}
          markers={markers}
          selection={selection}
          onSelectionChange={setSelection}
          view={view}
          lettered
        />
      </Card>
      <Card xstyle={styles.changes}>
        <ChangeList
          markers={markers}
          periodLabel={(key) => points.find((point) => point.key === key)?.shortLabel ?? ''}
        />
      </Card>
      <Card xstyle={styles.card}>
        <TimeSeries
          label="Clicks per day"
          unit="clicks"
          points={sparse}
          markers={[{ key: sparse[2].key, label: '10:05 You created' }]}
          view={view}
        />
      </Card>
      <Card xstyle={styles.card}>
        <TimeSeries
          label="Clicks per day"
          unit="clicks"
          points={points.map((point) => ({ ...point, value: 0, secondary: 0 }))}
          view={view}
        />
      </Card>
      <Text size="sm">
        {selection
          ? `Selected ${points[selection.start].label} to ${points[selection.end].label}`
          : 'Drag across the chart to select a range'}
      </Text>
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 },
  card: { width: '100%', boxSizing: 'border-box' },
  changes: { width: 320, height: 160, boxSizing: 'border-box' },
})
