import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { useNow } from '@/components/ui/use-now'
import type { AnalyticsRange } from './analytics-ranges'
import type { AnalyticsSelection } from './analytics.schema'
import { analyticsDateBounds } from './analytics-date-bounds'
import { AnalyticsDateRange } from './blocks/analytics-date-range'
import { AnalyticsSelectTrigger } from './blocks/analytics-select-trigger'
import { localDay } from './local-day'
import { useViewerTimeZone } from './use-viewer-time-zone'

const ranges: Array<{ value: AnalyticsRange; label: string }> = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '3d', label: 'Last 3 days' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'custom', label: 'Custom range' },
]

export function AnalyticsRangePicker({
  selection,
  onChange,
}: {
  selection: AnalyticsSelection
  onChange: (selection: AnalyticsSelection) => void
}) {
  const now = useNow()
  const bounds = analyticsDateBounds(now, useViewerTimeZone())
  const choose = (range: AnalyticsSelection['range']) => {
    // A custom range starts as the last seven days, ready to adjust.
    onChange(
      range === 'custom'
        ? {
            ...selection,
            range,
            from: selection.from ?? localDay(now, -6),
            to: selection.to ?? localDay(now),
          }
        : { ...selection, range, from: undefined, to: undefined },
    )
  }
  const edge = (key: 'from' | 'to') => (value: string) => {
    const next = { ...selection, [key]: value }
    if (next.from && next.to && next.from <= next.to) onChange(next)
  }
  return (
    <>
      <Select
        items={ranges}
        value={selection.range}
        onValueChange={(next) => {
          const range = ranges.find((item) => item.value === next)
          if (range) choose(range.value)
        }}
      >
        <AnalyticsSelectTrigger aria-label="Time range">
          <SelectValue />
        </AnalyticsSelectTrigger>
        <SelectContent>
          {ranges.map((range) => (
            <SelectItem key={range.value} value={range.value}>
              {range.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selection.range === 'custom' && (
        <AnalyticsDateRange>
          <Input
            type="date"
            aria-label="From"
            min={bounds.min}
            max={selection.to ?? bounds.max}
            value={selection.from ?? ''}
            onValueChange={edge('from')}
          />
          <Input
            type="date"
            aria-label="To"
            min={selection.from ?? bounds.min}
            max={bounds.max}
            value={selection.to ?? ''}
            onValueChange={edge('to')}
          />
        </AnalyticsDateRange>
      )}
    </>
  )
}
