import { useState } from 'react'
import { ClickIcon } from '@/components/icons/click-icon'
import { VisitorsIcon } from '@/components/icons/visitors-icon'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AnalyticsChart } from './analytics-chart'
import { AnalyticsReportSections } from './analytics-report-sections'
import { AnalyticsStat } from './analytics-stat'
import { AnalyticsStatLabel } from './analytics-stat-label'
import { AnalyticsStatValue } from './analytics-stat-value'
import { sampleAnalytics } from './sample-analytics'
import { AnalyticsStatGrid } from './analytics-stat-grid'

export default function AnalyticsReportPreview() {
  const [updating, setUpdating] = useState(false)
  return (
    <>
      <Button onClick={() => setUpdating((current) => !current)}>
        {updating ? 'Show loaded report' : 'Show a filter loading'}
      </Button>
      <AnalyticsReportSections aria-busy={updating}>
        <AnalyticsStatGrid>
          <AnalyticsStat>
            <AnalyticsStatLabel icon={<ClickIcon />}>Clicks</AnalyticsStatLabel>
            <AnalyticsStatValue>1,284</AnalyticsStatValue>
          </AnalyticsStat>
          <AnalyticsStat>
            <AnalyticsStatLabel icon={<VisitorsIcon />}>Unique visitors</AnalyticsStatLabel>
            <AnalyticsStatValue>612</AnalyticsStatValue>
          </AnalyticsStat>
        </AnalyticsStatGrid>
        <Card>
          <AnalyticsChart series={sampleAnalytics.series} bucket="day" />
        </Card>
      </AnalyticsReportSections>
    </>
  )
}
