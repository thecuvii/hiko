import { Card } from '@/components/ui/card'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { AnalyticsBreakdownSkeleton } from './analytics-breakdown-skeleton'
import { AnalyticsGeographyBody } from './analytics-geography-body'
import { AnalyticsGeographyHeader } from './analytics-geography-header'
import { AnalyticsGeographyMapPlaceholder } from './analytics-geography-map-placeholder'
import { AnalyticsSpanBadge } from './analytics-span-badge'

// The same title line, map slot and country rows while data loads. The map's slot keeps its placeholder, as
// the loaded card that replaces this one draws its own map.
export function AnalyticsGeographySkeleton() {
  return (
    <Card aria-busy="true">
      <AnalyticsGeographyHeader>
        <AnalyticsSpanBadge>Last 7 days</AnalyticsSpanBadge>
      </AnalyticsGeographyHeader>
      <AnalyticsGeographyBody map={<AnalyticsGeographyMapPlaceholder />}>
        <VisuallyHidden role="status">Loading clicks by country</VisuallyHidden>
        <AnalyticsBreakdownSkeleton rows={6} />
      </AnalyticsGeographyBody>
    </Card>
  )
}
