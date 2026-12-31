import { ClickIcon } from '@/components/icons/click-icon'
import { VisitorsIcon } from '@/components/icons/visitors-icon'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { AnalyticsReportSections } from './analytics-report-sections'
import { AnalyticsStatGrid } from './analytics-stat-grid'
import { AnalyticsStatSkeleton } from './analytics-stat-skeleton'
import { AnalyticsReportStatus } from './analytics-report-status'

// The summary decides whether a report is available and how its sections are shaped. Only the stable
// headline anchors appear before that decision; the real sections arrive together below them.
export function AnalyticsReportSkeleton() {
  return (
    <AnalyticsReportSections aria-busy="true">
      <VisuallyHidden role="status">Loading analytics</VisuallyHidden>
      <AnalyticsStatGrid>
        <AnalyticsStatSkeleton label="Clicks" icon={<ClickIcon />} />
        <AnalyticsStatSkeleton label="Unique visitors" icon={<VisitorsIcon />} />
      </AnalyticsStatGrid>
      <AnalyticsReportStatus />
    </AnalyticsReportSections>
  )
}
