import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { CompareTable } from '@/components/charts/compare-table'
import { Text } from '@/components/ui/text'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { AnalyticsCompareBody } from './analytics-compare-body'
import { AnalyticsCompareSummary } from './analytics-compare-summary'
import { AnalyticsSummary } from './analytics-summary'
import { AnalyticsPreviewStatePicker, type AnalyticsPreviewState } from './analytics-preview-state-picker'
import { AnalyticsCompareSkeleton } from './analytics-compare-skeleton'

const summaryStates = [
  { value: 'idle', label: 'Idle' },
  { value: 'pending', label: 'Pending' },
  { value: 'complete', label: 'Summary' },
  { value: 'error', label: 'Summary error' },
] as const

const terminalMessages: Partial<Record<AnalyticsPreviewState, string>> = {
  empty: 'No values had enough clicks in either range',
  error: 'Could not load comparison. Try again.',
  unavailable: 'Analytics is not set up',
}
const summaries = {
  pending: <Text size="sm">Summarizing the selected comparison…</Text>,
  complete: (
    <AnalyticsSummary rows={[1, 3]}>
      Most of the extra 211 fictional clicks came from source-1.example.com [1], mainly on desktop [3]. The
      same rows remain in the comparison table for inspection, even when this sentence wraps across several
      lines.
    </AnalyticsSummary>
  ),
  error: (
    <Alert tone="neutral">
      <AlertDescription>
        Could not summarize the selected comparison. The table still shows the recorded values. Try again.
      </AlertDescription>
    </Alert>
  ),
  idle: <Text size="sm">Use Summarize for a sentence explaining the selected comparison.</Text>,
}

export default function AnalyticsCompareSkeletonPreview() {
  const [state, setState] = useState<AnalyticsPreviewState>('loading')
  const [summaryState, setSummaryState] = useState<(typeof summaryStates)[number]['value']>('idle')
  const rows = Array.from({ length: state === 'full' ? 10 : 1 }, (_, index) => ({
    key: `source-${index}`,
    dimension: 'Referrer',
    value: `source-${index + 1}.example.com`,
    selected: 120 - index * 9,
    baseline: 20 + index,
  }))
  return (
    <div {...stylex.props(styles.stack)}>
      <AnalyticsPreviewStatePicker value={state} onChange={setState} />
      <SegmentedControl
        aria-label="Summary state"
        options={summaryStates}
        value={summaryState}
        onValueChange={setSummaryState}
        xstyle={styles.controls}
      />
      <Card render={<section aria-label="Comparison preview" />}>
        <AnalyticsCompareSummary aria-busy={summaryState === 'pending'}>
          {summaries[summaryState]}
        </AnalyticsCompareSummary>
        <AnalyticsCompareBody selected aria-busy={state === 'loading' || undefined}>
          {state === 'loading' ? (
            <AnalyticsCompareSkeleton />
          ) : state === 'full' || state === 'few' ? (
            <>
              <Text size="sm">120 clicks selected · 20 clicks a week earlier</Text>
              <CompareTable
                caption="Fictional selected stretch compared with last week"
                selectedLabel="Selected"
                baselineLabel="Week before"
                rows={rows}
              />
              <Text size="sm">Values with under 3 clicks on both sides are hidden</Text>
            </>
          ) : (
            <Text size="sm">{terminalMessages[state]}</Text>
          )}
        </AnalyticsCompareBody>
      </Card>
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
  controls: { flexWrap: 'wrap', maxWidth: '100%', boxSizing: 'border-box' },
})
