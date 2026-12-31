import { useState } from 'react'
import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card-title'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Text } from '@/components/ui/text'
import { chartViews } from '@/modules/analytics/chart-views'
import { AnalyticsPreviewStatePicker, type AnalyticsPreviewState } from './analytics-preview-state-picker'
import { AnalyticsUtmBreakdown } from './analytics-utm-breakdown'

const items = Array.from({ length: 10 }, (_, index) => ({
  value: `v:campaign-${index + 1}`,
  label:
    index === 0
      ? 'A fictional campaign with a long source label that remains readable when the row wraps'
      : `Campaign ${index + 1}`,
  visits: 120 - index * 9,
}))

export default function AnalyticsUtmBreakdownPreview() {
  const [state, setState] = useState<AnalyticsPreviewState>('full')
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [active, setActive] = useState<string>()
  return (
    <div {...stylex.props(styles.stack)}>
      <AnalyticsPreviewStatePicker value={state} onChange={setState} />
      <SegmentedControl aria-label="UTM view" options={chartViews} value={view} onValueChange={setView} />
      <Card render={<section aria-label="UTM preview" />}>
        <CardTitle icon={<UtmTemplateIcon />}>UTM performance</CardTitle>
        <AnalyticsUtmBreakdown
          label="Source"
          items={state === 'full' ? items : state === 'few' ? items.slice(0, 1) : []}
          active={active}
          onSelect={setActive}
          view={view}
          loading={state === 'loading'}
          message={
            state === 'error' || state === 'unavailable' ? (
              <Text size="sm">
                {state === 'error' ? 'Could not load UTM values. Try again.' : 'Analytics is not set up'}
              </Text>
            ) : undefined
          }
        />
      </Card>
    </div>
  )
}

const styles = stylex.create({ stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 } })
