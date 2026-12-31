import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { CardTitle } from '@/components/ui/card-title'
import { AnalyticsDimensionIcon } from './analytics-dimension-icon'
import { formatNumber } from '@/components/ui/format-number'
import { Text } from '@/components/ui/text'
import { AnalyticsBreakdownCard } from './analytics-breakdown-card'
import { AnalyticsBreakdownBody } from './analytics-breakdown-body'
import { AnalyticsBreakdownItem } from './analytics-breakdown-item'
import { AnalyticsBreakdownLabel } from './analytics-breakdown-label'
import { AnalyticsBreakdownList } from './analytics-breakdown-list'
import { AnalyticsBreakdownValue } from './analytics-breakdown-value'
import { AnalyticsBreakdownSkeleton } from './analytics-breakdown-skeleton'
import { AnalyticsPreviewStatePicker, type AnalyticsPreviewState } from './analytics-preview-state-picker'
import { sampleAnalytics } from './sample-analytics'

export default function AnalyticsBreakdownPreview() {
  const [state, setState] = useState<AnalyticsPreviewState>('full')
  const [active, setActive] = useState<string | undefined>('search.example.org')
  const items =
    state === 'full'
      ? sampleAnalytics.referrers
      : state === 'few'
        ? sampleAnalytics.referrers.slice(0, 1)
        : []
  const max = Math.max(1, ...items.map((item) => item.visits))
  return (
    <div {...stylex.props(styles.stack)}>
      <AnalyticsPreviewStatePicker value={state} onChange={setState} />
      <AnalyticsBreakdownCard render={<section aria-label="Referrers preview" />}>
        <CardTitle icon={<AnalyticsDimensionIcon dimension="referrer" />}>Referrers</CardTitle>
        <AnalyticsBreakdownBody
          role="region"
          aria-label="Referrer values"
          tabIndex={0}
          aria-busy={state === 'loading' || undefined}
        >
          {state === 'loading' ? (
            <AnalyticsBreakdownSkeleton />
          ) : state === 'error' || state === 'unavailable' ? (
            <Text size="sm">
              {state === 'error' ? 'Could not load referrers. Try again.' : 'Analytics is not set up'}
            </Text>
          ) : items.length ? (
            <AnalyticsBreakdownList>
              {items.map((item) => (
                <AnalyticsBreakdownItem
                  key={item.value}
                  active={item.value === active}
                  share={item.visits / max}
                  onClick={() => setActive(item.value === active ? undefined : item.value)}
                >
                  <AnalyticsBreakdownLabel
                    icon={<AnalyticsDimensionIcon dimension="referrer" value={item.value} />}
                  >
                    {item.label}
                  </AnalyticsBreakdownLabel>
                  <AnalyticsBreakdownValue>{formatNumber(item.visits)}</AnalyticsBreakdownValue>
                </AnalyticsBreakdownItem>
              ))}
            </AnalyticsBreakdownList>
          ) : (
            <Text size="sm">No clicks in this period</Text>
          )}
        </AnalyticsBreakdownBody>
      </AnalyticsBreakdownCard>
    </div>
  )
}

const styles = stylex.create({ stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 } })
