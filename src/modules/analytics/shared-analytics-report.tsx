import { useState } from 'react'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { ClickIcon } from '@/components/icons/click-icon'
import { VisitorsIcon } from '@/components/icons/visitors-icon'
import { Card } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card-title'
import { Text } from '@/components/ui/text'
import { formatNumber } from '@/components/ui/format-number'
import { formatDate } from '@/components/ui/format-date'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { SectionActions } from '@/components/layout/section-actions'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import type { SharedAnalyticsReport as Report } from './shared-analytics'
import { AnalyticsShareScope } from '@/modules/analytics/blocks/analytics-share-scope'
import { AnalyticsReportSections } from '@/modules/analytics/blocks/analytics-report-sections'
import { AnalyticsReportGrid } from '@/modules/analytics/blocks/analytics-report-grid'
import { AnalyticsStatGrid } from '@/modules/analytics/blocks/analytics-stat-grid'
import { AnalyticsStat } from '@/modules/analytics/blocks/analytics-stat'
import { AnalyticsStatLabel } from '@/modules/analytics/blocks/analytics-stat-label'
import { AnalyticsStatValue } from '@/modules/analytics/blocks/analytics-stat-value'
import { AnalyticsChart } from '@/modules/analytics/blocks/analytics-chart'
import { AnalyticsBreakdownCard } from '@/modules/analytics/blocks/analytics-breakdown-card'
import { AnalyticsBreakdownBody } from '@/modules/analytics/blocks/analytics-breakdown-body'
import { AnalyticsBreakdownList } from '@/modules/analytics/blocks/analytics-breakdown-list'
import { AnalyticsBreakdownItem } from '@/modules/analytics/blocks/analytics-breakdown-item'
import { AnalyticsBreakdownLabel } from '@/modules/analytics/blocks/analytics-breakdown-label'
import { AnalyticsBreakdownValue } from '@/modules/analytics/blocks/analytics-breakdown-value'
import { analyticsDimensionTitles } from './analytics-dimension-titles'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import { chartViews } from './chart-views'

export function SharedAnalyticsReport({ report }: { report: Report }) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  return (
    <AnalyticsReportSections>
      <Card>
        <AnalyticsShareScope scope={report.scope} window={report.window} />
        <Text size="sm">
          Fixed time window. Late-arriving clicks may update totals. Access expires{' '}
          {formatDate(report.expiresAt, true)} (your local time).
        </Text>
      </Card>
      <AnalyticsStatGrid>
        <AnalyticsStat>
          <AnalyticsStatLabel icon={<ClickIcon />}>Clicks</AnalyticsStatLabel>
          <AnalyticsStatValue>{formatNumber(report.current.visits)}</AnalyticsStatValue>
        </AnalyticsStat>
        <AnalyticsStat>
          <AnalyticsStatLabel icon={<VisitorsIcon />}>
            {report.sampled ? 'Unique visitors (sampled)' : 'Unique visitors'}
          </AnalyticsStatLabel>
          <AnalyticsStatValue>{formatNumber(report.current.visitors)}</AnalyticsStatValue>
        </AnalyticsStat>
      </AnalyticsStatGrid>
      {report.current.visits === 0 ? (
        <Card>
          <EmptyState>
            <EmptyStateTitle>No clicks in this report</EmptyStateTitle>
            <EmptyStateDescription>
              No traffic matches the shared time window and filters.
            </EmptyStateDescription>
          </EmptyState>
        </Card>
      ) : (
        <>
          <Card render={<section aria-label="Clicks over time" />}>
            <SectionHeader>
              <SectionTitle icon={<AnalyticsIcon />}>Clicks over time</SectionTitle>
              <SectionActions>
                <SegmentedControl
                  aria-label="Clicks view"
                  options={chartViews}
                  value={view}
                  onValueChange={setView}
                />
              </SectionActions>
            </SectionHeader>
            <AnalyticsChart series={report.series} bucket={report.window.bucket} view={view} />
          </Card>
          <AnalyticsReportGrid>
            {report.breakdowns.map(({ dimension, items }) => (
              <AnalyticsBreakdownCard
                key={dimension}
                render={<section aria-label={analyticsDimensionTitles[dimension].breakdown} />}
              >
                <CardTitle icon={<AnalyticsDimensionIcon dimension={dimension} />}>
                  {analyticsDimensionTitles[dimension].breakdown}
                </CardTitle>
                <AnalyticsBreakdownBody
                  role="region"
                  aria-label={`${analyticsDimensionTitles[dimension].breakdown} values`}
                  tabIndex={0}
                >
                  {items.length ? (
                    <AnalyticsBreakdownList>
                      {items.map((item) => (
                        <AnalyticsBreakdownItem
                          key={'countryCode' in item ? (item.countryCode ?? 'unknown') : item.label}
                          share={item.visits / Math.max(1, ...items.map((row) => row.visits))}
                        >
                          <AnalyticsBreakdownLabel
                            icon={
                              <AnalyticsDimensionIcon
                                dimension={dimension}
                                value={'countryCode' in item ? (item.countryCode ?? undefined) : item.label}
                              />
                            }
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
            ))}
          </AnalyticsReportGrid>
        </>
      )}
    </AnalyticsReportSections>
  )
}
