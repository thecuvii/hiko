import { Radio } from '@/components/ui/radio'
import { LinkFiltersOption } from './blocks/link-filters-option'
import { LinkFiltersRadioGroup } from './blocks/link-filters-radio-group'

// One choice among a filter's options.
export function FilterRadios({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: ReadonlyArray<{ value: string; label: string }>
  value: string
  onChange: (value: string) => void
}) {
  return (
    <LinkFiltersRadioGroup aria-label={label} value={value} onValueChange={onChange}>
      {options.map((option) => (
        <LinkFiltersOption key={option.value}>
          <Radio value={option.value} />
          {option.label}
        </LinkFiltersOption>
      ))}
    </LinkFiltersRadioGroup>
  )
}
