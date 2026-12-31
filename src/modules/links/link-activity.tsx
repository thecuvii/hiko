import { LiveIcon } from '@/components/icons/live-icon'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Alert } from '@/components/ui/alert'
import { AlertAction } from '@/components/ui/alert-action'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { analytics } from '@/modules/analytics/analytics'
import type { AnalyticsSelection } from '@/modules/analytics/analytics.schema'
import { AnalyticsRangePicker } from '@/modules/analytics/analytics-range-picker'
import { AnalyticsStats } from '@/modules/analytics/analytics-stats'
import { AnalyticsTrend } from '@/modules/analytics/analytics-trend'
import { AnalyticsChanges } from '@/modules/analytics/analytics-changes'
import { AnalyticsTrendChanges } from '@/modules/analytics/blocks/analytics-trend-changes'
import { AnalyticsUnavailable } from '@/modules/analytics/analytics-unavailable'
import { AnalyticsReportSections } from '@/modules/analytics/blocks/analytics-report-sections'
import { ExportAnalyticsButton } from '@/modules/analytics/export-analytics-button'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { LinkActivitySkeleton } from '@/modules/links/blocks/link-activity-skeleton'
import { LinkActivityStatus } from '@/modules/links/blocks/link-activity-status'
import { LinkActivityBreakdown } from './link-activity-breakdown'
import { LinkLastClick } from './link-last-click'

// What one link's clicks did over a range of its own: headline numbers with the last click, clicks over time
// with the link's changes marked, and one breakdown at a time. Anything wider opens the organization's
// analytics on this link and range. Stale numbers dim while another range loads.
export function LinkActivity({ id }: { id: string }) {
  const organizationId = useOrganizationId()
  const [view, setView] = useState<AnalyticsSelection>({ range: '7d' })
  const selection = { ...view, linkId: id, previousSeries: true }
  const { data, isPending, isUpdating, error, isFetching, refetch } = analytics.useSummary(selection, {
    // Keep a failed initial prefetch local to Activity until explicitly retried.
    retryOnMount: false,
  })
  const [loaded, setLoaded] = useState({ data, view })
  if (data && !isUpdating && !error && (data !== loaded.data || view !== loaded.view)) {
    setLoaded({ data, view })
  }
  // A failed range change can clear query data; keep the established report structure on screen.
  const available = data?.available ?? loaded.data?.available
  const reportSelection = { ...loaded.view, linkId: id, previousSeries: true }
  return (
    <>
      <SectionHeader>
        <SectionTitle icon={<LiveIcon />}>Activity</SectionTitle>
        <LinkActivityStatus failed={Boolean(error)} retained={available !== undefined} />
        <SectionActions>
          <AnalyticsRangePicker selection={selection} onChange={setView} />
          <ExportAnalyticsButton selection={selection} />
          {available !== false && (
            <Button
              nativeButton={false}
              render={
                <Link to="/org/$orgId/analytics" params={{ orgId: organizationId }} search={selection} />
              }
            >
              Open in Analytics
            </Button>
          )}
        </SectionActions>
      </SectionHeader>
      {isPending && available === undefined ? (
        <LinkActivitySkeleton />
      ) : error && available === undefined ? (
        <Alert>
          <AlertDescription>{errorMessage(error)}</AlertDescription>
          <AlertAction>
            <Button disabled={isFetching} onClick={() => void refetch()}>
              Retry
            </Button>
          </AlertAction>
        </Alert>
      ) : !available ? (
        <AnalyticsUnavailable />
      ) : (
        <AnalyticsReportSections aria-busy={isPending || isUpdating}>
          <AnalyticsStats selection={reportSelection}>
            <LinkLastClick id={id} selection={reportSelection} />
          </AnalyticsStats>
          <AnalyticsTrendChanges>
            <AnalyticsTrend selection={reportSelection} onChange={setView} lettered />
            <AnalyticsChanges selection={reportSelection} />
          </AnalyticsTrendChanges>
          <LinkActivityBreakdown selection={reportSelection} />
        </AnalyticsReportSections>
      )}
    </>
  )
}
