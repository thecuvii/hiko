import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select-value'
import { AnalyticsDateRange } from './analytics-date-range'
import { AnalyticsSelectTrigger } from './analytics-select-trigger'

const ranges = [{ value: 'custom', label: 'Custom range' }]

// A custom range in the page header: the range select, then the from and to dates.
export default function AnalyticsDateRangePreview() {
  return (
    <PageHeader>
      <PageHeaderHeading>
        <PageHeaderTitle>Analytics</PageHeaderTitle>
      </PageHeaderHeading>
      <PageHeaderActions>
        <Select items={ranges} value="custom">
          <AnalyticsSelectTrigger aria-label="Time range">
            <SelectValue />
          </AnalyticsSelectTrigger>
        </Select>
        <AnalyticsDateRange>
          <Input type="date" aria-label="From" defaultValue="2026-01-01" />
          <Input type="date" aria-label="To" defaultValue="2026-01-14" />
        </AnalyticsDateRange>
      </PageHeaderActions>
    </PageHeader>
  )
}
