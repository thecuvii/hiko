import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { analyticsSpanStyles } from './analytics-span-styles'

// The span a card's numbers cover, picked from `options` on its title line, for a card whose span is its own
// setting; its trigger keeps AnalyticsSpanBadge's shape.
export function AnalyticsSpanSelect<const Value extends string>({
  value,
  options,
  onValueChange,
}: {
  value: Value
  options: ReadonlyArray<{ value: Value; label: string }>
  onValueChange: (value: Value) => void
}) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        const option = options.find((candidate) => candidate.value === next)
        if (option) onValueChange(option.value)
      }}
    >
      <SelectTrigger aria-label="Span" xstyle={[analyticsSpanStyles.badge, analyticsSpanStyles.trigger]}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
