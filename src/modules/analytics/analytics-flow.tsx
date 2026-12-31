import { useState } from 'react'
import { RouteIcon } from '@/components/icons/route-icon'
import { FlowChart } from '@/components/charts/flow-chart'
import { Section } from '@/components/layout/section'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Card } from '@/components/ui/card'
import { errorMessage } from '@/components/ui/error-message'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Text } from '@/components/ui/text'
import { analytics } from './analytics'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsFlowMessage } from '@/modules/analytics/blocks/analytics-flow-message'
import { AnalyticsFlowSkeleton } from '@/modules/analytics/blocks/analytics-flow-skeleton'
import { AnalyticsFlowViewport } from '@/modules/analytics/blocks/analytics-flow-viewport'
import { chartViews } from './chart-views'

const stages = [
  { value: 'none', label: 'Two stages' },
  { value: 'route', label: 'With route' },
  { value: 'country', label: 'With country' },
] as const

// Where clicks come from and which links they reach, optionally on to the route branch or country.
export function AnalyticsFlow({ selection }: { selection: AnalyticsSelection }) {
  const [third, setThird] = useState<'none' | 'route' | 'country'>('none')
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const result = analytics.useFlow(selection, third === 'none' ? undefined : third)
  const { data, isPending, isUpdating } = result
  const state = flowState(result)
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<RouteIcon />}>Flow</SectionTitle>
        <SectionDescription>Top five at each stage, the rest in Other.</SectionDescription>
        <SectionActions>
          <SegmentedControl
            aria-label="Flow stages"
            options={stages}
            value={third}
            onValueChange={setThird}
          />
          <SegmentedControl
            aria-label="Flow view"
            options={chartViews}
            value={view}
            onValueChange={setView}
          />
        </SectionActions>
      </SectionHeader>
      <Card>
        <AnalyticsFlowViewport
          chart={Boolean(!isPending && data?.available && data.links.length > 0 && view === 'chart')}
          aria-busy={isUpdating || isPending}
        >
          {state.kind === 'pending' ? (
            <AnalyticsFlowSkeleton />
          ) : state.kind === 'message' ? (
            <AnalyticsFlowMessage>
              <Text size="sm">{state.message}</Text>
            </AnalyticsFlowMessage>
          ) : (
            <FlowChart
              label={
                third === 'none' ? 'Clicks from source to link' : `Clicks from source to link to ${third}`
              }
              unit="clicks"
              stages={state.data.stages}
              links={state.data.links}
              view={view}
            />
          )}
        </AnalyticsFlowViewport>
      </Card>
    </Section>
  )
}

// Flow failures replace cached chart contents; pending takes precedence over every terminal state.
function flowState({ data, isPending, error }: ReturnType<typeof analytics.useFlow>) {
  if (isPending) return { kind: 'pending' } as const
  if (error) return { kind: 'message', message: errorMessage(error) } as const
  if (!data?.available) return { kind: 'message', message: 'Analytics is not set up' } as const
  if (data.links.length === 0) return { kind: 'message', message: 'No clicks in this period' } as const
  return { kind: 'ready', data } as const
}
