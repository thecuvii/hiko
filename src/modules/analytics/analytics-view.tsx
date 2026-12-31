import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsDomainSelect } from './analytics-domain-select'
import { AnalyticsFilterChips } from './analytics-filter-chips'
import { AnalyticsRangePicker } from './analytics-range-picker'
import { AnalyticsReport } from './analytics-report'
import { ExportAnalyticsButton } from './export-analytics-button'
import { ShareAnalyticsButton } from './share-analytics-button'

// The organization-wide page, with its tools in the page header.
export function AnalyticsView({
  selection,
  onChange,
}: {
  selection: AnalyticsSelection
  onChange: (selection: AnalyticsSelection) => void
}) {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Analytics</PageHeaderTitle>
        </PageHeaderHeading>
        <PageHeaderActions>
          <AnalyticsRangePicker selection={selection} onChange={onChange} />
          <AnalyticsDomainSelect
            value={selection.domainId ?? ''}
            onChange={(domainId) => onChange({ ...selection, domainId: domainId || undefined })}
          />
          <ExportAnalyticsButton selection={selection} />
          <ShareAnalyticsButton selection={selection} />
        </PageHeaderActions>
      </PageHeader>
      <AnalyticsFilterChips selection={selection} onChange={onChange} />
      <AnalyticsReport selection={selection} onChange={onChange} />
    </>
  )
}
