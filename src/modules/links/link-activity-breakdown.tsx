import { TabsPanel } from '@/components/ui/tabs-panel'
import { TabsTab } from '@/components/ui/tabs-tab'
import { AnalyticsBreakdown } from '@/modules/analytics/analytics-breakdown'
import { analyticsDimensionTitles } from '@/modules/analytics/analytics-dimension-titles'
import { AnalyticsGeography } from '@/modules/analytics/analytics-geography'
import type { AnalyticsSelection } from '@/modules/analytics/analytics.schema'
import { LinkDetailTabs } from './blocks/link-detail-tabs'
import { LinkDetailTabsList } from './blocks/link-detail-tabs-list'

const dimensions = ['referrer', 'device'] as const

// Where a link's clicks came from, one view at a time: places, referrers or devices. Rows only read; the
// organization's analytics narrows by them.
export function LinkActivityBreakdown({ selection }: { selection: AnalyticsSelection }) {
  return (
    <LinkDetailTabs defaultValue="where">
      <LinkDetailTabsList aria-label="Breakdown">
        <TabsTab value="where">Where</TabsTab>
        {dimensions.map((dimension) => (
          <TabsTab key={dimension} value={dimension}>
            {analyticsDimensionTitles[dimension].filter}
          </TabsTab>
        ))}
      </LinkDetailTabsList>
      <TabsPanel value="where">
        <AnalyticsGeography selection={selection} />
      </TabsPanel>
      {dimensions.map((dimension) => (
        <TabsPanel key={dimension} value={dimension}>
          <AnalyticsBreakdown selection={selection} dimension={dimension} />
        </TabsPanel>
      ))}
    </LinkDetailTabs>
  )
}
