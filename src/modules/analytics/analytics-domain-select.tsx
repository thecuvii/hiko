import type { ComponentProps } from 'react'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { domains } from '@/modules/domains/domains'
import { AnalyticsSelectTrigger } from './blocks/analytics-select-trigger'

// Narrows the report to one domain; the empty value stands for all of them.
export function AnalyticsDomainSelect({
  value,
  onChange,
  portalContainer,
}: {
  value: string
  onChange: (domainId: string) => void
  portalContainer?: ComponentProps<typeof SelectContent>['container']
}) {
  const options = domains.useOptions('All domains')
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        const option = options.find((item) => item.value === next)
        if (option) onChange(option.value)
      }}
    >
      <AnalyticsSelectTrigger aria-label="Domain">
        <SelectValue />
      </AnalyticsSelectTrigger>
      <SelectContent container={portalContainer}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
