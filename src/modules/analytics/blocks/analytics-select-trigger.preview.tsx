import { useState } from 'react'
import { DownloadIcon } from '@/components/icons/download-icon'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { AnalyticsSelectTrigger } from './analytics-select-trigger'

const ranges = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
]

const domains = [
  { value: '', label: 'All domains' },
  { value: 'domain-1', label: 'go.example.com' },
]

// The report's tools as they sit in the analytics page header.
export default function AnalyticsSelectTriggerPreview() {
  const [range, setRange] = useState('7d')
  const [domain, setDomain] = useState('')
  return (
    <PageHeader>
      <PageHeaderHeading>
        <PageHeaderTitle>Analytics</PageHeaderTitle>
      </PageHeaderHeading>
      <PageHeaderActions>
        <Select
          items={ranges}
          value={range}
          onValueChange={(next) => {
            if (next) setRange(next)
          }}
        >
          <AnalyticsSelectTrigger aria-label="Time range">
            <SelectValue />
          </AnalyticsSelectTrigger>
          <SelectContent>
            {ranges.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={domains}
          value={domain}
          onValueChange={(next) => {
            if (next !== null) setDomain(next)
          }}
        >
          <AnalyticsSelectTrigger aria-label="Domain">
            <SelectValue />
          </AnalyticsSelectTrigger>
          <SelectContent>
            {domains.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button>
          <DownloadIcon />
          Export CSV
        </Button>
      </PageHeaderActions>
    </PageHeader>
  )
}
