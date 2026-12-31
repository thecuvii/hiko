import { useState } from 'react'
import { Section } from '@/components/layout/section'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionActions } from '@/components/layout/section-actions'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { downloadCsv } from '@/components/ui/download-csv'
import { analytics } from './analytics'
import { analyticsDimensionTitles } from './analytics-dimension-titles'
import type { AnalyticsSelection } from './analytics.schema'
import type { UtmDimension } from './utm-dimensions'
import { AnalyticsSelectTrigger } from '@/modules/analytics/blocks/analytics-select-trigger'
import { AnalyticsUtmBreakdown } from '@/modules/analytics/blocks/analytics-utm-breakdown'
import { AnalyticsUtmHeading } from '@/modules/analytics/blocks/analytics-utm-heading'
import { chartViews } from './chart-views'
import { useViewerTimeZone } from './use-viewer-time-zone'
import { errorMessage } from '@/components/ui/error-message'

const groups = [
  { value: 'utmSource', label: 'Source' },
  { value: 'utmMedium', label: 'Medium' },
  { value: 'utmCampaign', label: 'Campaign' },
  { value: 'utmTerm', label: 'Term' },
  { value: 'utmContent', label: 'Content' },
] as const

export function AnalyticsUtm({
  selection,
  onChange,
}: {
  selection: AnalyticsSelection
  onChange: (selection: AnalyticsSelection) => void
}) {
  const timeZone = useViewerTimeZone()
  const [dimension, setDimension] = useState<UtmDimension>('utmSource')
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const { data, isPending, isUpdating, error } = analytics.useSummary(selection)
  const items = data?.breakdowns[dimension] ?? []
  const label = analyticsDimensionTitles[dimension].filter
  return (
    <Section aria-label="UTM performance">
      <SectionHeader>
        <AnalyticsUtmHeading />
        <SectionActions>
          <Select
            items={groups}
            value={dimension}
            onValueChange={(value) => {
              const group = groups.find((item) => item.value === value)
              if (group) setDimension(group.value)
            }}
          >
            <AnalyticsSelectTrigger aria-label="UTM grouping">
              <SelectValue />
            </AnalyticsSelectTrigger>
            <SelectContent>
              {groups.map((group) => (
                <SelectItem key={group.value} value={group.value}>
                  {group.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SegmentedControl aria-label="UTM view" options={chartViews} value={view} onValueChange={setView} />
          <Button
            size="sm"
            disabled={isUpdating || !items.length}
            onClick={() =>
              downloadCsv('hiko-utm.csv', [
                ['dimension', 'value', 'capture_status', 'clicks', 'time_zone', 'filters'],
                ...items.map((item) => [
                  dimension,
                  item.label,
                  item.value.startsWith('v:') ? 'recorded' : item.value,
                  item.visits,
                  timeZone,
                  JSON.stringify(selection),
                ]),
              ])
            }
          >
            Export UTM CSV
          </Button>
        </SectionActions>
      </SectionHeader>
      <Card>
        <AnalyticsUtmBreakdown
          items={items}
          loading={isPending}
          message={
            error ? (
              <Text size="sm">{errorMessage(error)}</Text>
            ) : data?.available === false ? (
              <Text size="sm">Analytics is not set up</Text>
            ) : undefined
          }
          label={label}
          active={selection[dimension]}
          view={view}
          onSelect={(value) =>
            onChange({ ...selection, [dimension]: selection[dimension] === value ? undefined : value })
          }
        />
      </Card>
    </Section>
  )
}
