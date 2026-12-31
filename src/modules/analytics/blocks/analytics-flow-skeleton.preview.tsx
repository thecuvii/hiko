import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { FlowChart } from '@/components/charts/flow-chart'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { chartViews } from '@/modules/analytics/chart-views'
import { AnalyticsPreviewStatePicker, type AnalyticsPreviewState } from './analytics-preview-state-picker'
import { AnalyticsFlowViewport } from './analytics-flow-viewport'
import { AnalyticsFlowMessage } from './analytics-flow-message'
import { AnalyticsFlowSkeleton } from './analytics-flow-skeleton'

export default function AnalyticsFlowSkeletonPreview() {
  const [state, setState] = useState<AnalyticsPreviewState>('loading')
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const loaded = state === 'full' || state === 'few'
  const nodes = [
    { key: 'launch', label: 'Launch', value: 24 },
    ...(state === 'full' ? [{ key: 'guide', label: 'Guide', value: 12 }] : []),
  ]
  return (
    <div {...stylex.props(styles.stack)}>
      <AnalyticsPreviewStatePicker value={state} onChange={setState} />
      <SegmentedControl aria-label="Flow view" options={chartViews} value={view} onValueChange={setView} />
      <Card render={<section aria-label="Flow preview" />}>
        <AnalyticsFlowViewport
          chart={loaded && view === 'chart'}
          aria-busy={state === 'loading' || undefined}
        >
          {state === 'loading' ? (
            <AnalyticsFlowSkeleton />
          ) : loaded ? (
            <FlowChart
              label="Fictional clicks from source to link"
              unit="clicks"
              view={view}
              stages={[
                { key: 'source', label: 'Source', nodes },
                { key: 'link', label: 'Link', nodes },
              ]}
              links={nodes.map((node) => ({ stage: 0, from: node.key, to: node.key, value: node.value }))}
            />
          ) : (
            <AnalyticsFlowMessage>
              {state === 'empty'
                ? 'No clicks match this period'
                : state === 'error'
                  ? 'Could not load flow. Try again.'
                  : 'Analytics is not set up'}
            </AnalyticsFlowMessage>
          )}
        </AnalyticsFlowViewport>
      </Card>
    </div>
  )
}

const styles = stylex.create({ stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 } })
