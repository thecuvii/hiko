import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { AnalyticsGeographyPlaces } from '@/modules/analytics/analytics-geography-places'
import { AnalyticsClickCount } from './analytics-click-count'
import { AnalyticsGeographyHeader } from './analytics-geography-header'
import { AnalyticsPreviewStatePicker, type AnalyticsPreviewState } from './analytics-preview-state-picker'
import { AnalyticsSpanBadge } from './analytics-span-badge'

const plenty = [
  { value: 'JP', label: 'Japan', visits: 796 },
  { value: 'US', label: 'United States', visits: 427 },
  { value: 'DE', label: 'Germany', visits: 175 },
  { value: 'FR', label: 'France', visits: 116 },
  { value: 'GB', label: 'United Kingdom', visits: 98 },
  { value: 'CA', label: 'Canada', visits: 74 },
  { value: 'NL', label: 'Netherlands', visits: 61 },
  { value: 'KR', label: 'South Korea', visits: 48 },
  { value: 'BR', label: 'Brazil', visits: 35 },
  { value: 'AU', label: 'Australia', visits: 27 },
]

const counted = (country: typeof plenty, visits: number) => ({
  data: { available: true, current: { visits }, breakdowns: { country } },
  isPending: false,
  error: null,
})

// What the summary returns in each state, as the card's own data hooks would hand it over.
const summaries = {
  full: counted(plenty, 1940),
  few: counted([{ value: 'JP', label: 'Japan', visits: 7 }], 7),
  empty: counted([], 0),
  loading: { isPending: true, error: null },
  error: { isPending: false, error: new Error('Could not load countries. Try again.') },
  unavailable: {
    data: { available: false, current: { visits: 0 }, breakdowns: { country: [] } },
    isPending: false,
    error: null,
  },
} satisfies Record<AnalyticsPreviewState, unknown>

// Fictional observations cover dense, sparse and terminal states in the real card layout.
export default function AnalyticsGeographyPreview() {
  const [state, setState] = useState<AnalyticsPreviewState>('full')
  const summary = summaries[state]
  const data = 'data' in summary ? summary.data : undefined
  return (
    <div {...stylex.props(styles.stack)}>
      <AnalyticsPreviewStatePicker value={state} onChange={setState} />
      <Card render={<section aria-label="Where preview" aria-busy={summary.isPending || undefined} />}>
        <AnalyticsGeographyHeader>
          {data?.available && <AnalyticsClickCount clicks={data.current.visits} />}
          <AnalyticsSpanBadge>Last 7 days</AnalyticsSpanBadge>
        </AnalyticsGeographyHeader>
        <AnalyticsGeographyPlaces
          key={state}
          summary={summary}
          clicks={data?.breakdowns.country.map((row) => ({ country: row.value, visits: row.visits })) ?? []}
          span="7 days"
        />
      </Card>
    </div>
  )
}

const styles = stylex.create({ stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 } })
