import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Badge } from '@/components/ui/badge'
import { Text } from '@/components/ui/text'
import { SharedAnalyticsFrame } from './blocks/shared-analytics-frame'
import { analyticsShares } from './analytics-shares'
import { SharedAnalyticsContent } from './shared-analytics-content'

export function SharedAnalyticsPage({ token }: { token: string }) {
  const { report, isFetching, refetch } = analyticsShares.useReport(token)
  return (
    <SharedAnalyticsFrame>
      <PageHeader>
        <PageHeaderHeading>
          <Text size="sm">Hiko · Shared report</Text>
          <PageHeaderTitle>Analytics</PageHeaderTitle>
        </PageHeaderHeading>
        <Badge>Read only</Badge>
      </PageHeader>
      <SharedAnalyticsContent report={report} isFetching={isFetching} onRetry={() => void refetch()} />
    </SharedAnalyticsFrame>
  )
}
