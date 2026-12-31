import { useState, type ComponentProps } from 'react'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { applyUtmTemplate } from '@/modules/utm-templates/apply-utm-template'
import { matchUtmTemplates } from '@/modules/utm-templates/match-utm-templates'
import type { UtmField } from '@/modules/utm-templates/utm-fields'
import { utmEntries } from './utm-entries'

type Templates = {
  items: readonly ({ id: string; name: string } & Record<UtmField, string>)[]
  isPending: boolean
  error: unknown
}

const placeholderText = ({ isPending, error, items }: Templates) =>
  isPending
    ? 'Loading templates…'
    : error
      ? 'Templates unavailable'
      : items.length
        ? 'Choose a template'
        : 'No saved templates'

// Shows the saved template a destination's UTM values match; choosing another sets all five values at once.
// Callers disable it while the destination is not editable.
export function LinkUtmTemplateSelect({
  destination,
  onDestinationChange,
  templates,
  disabled = false,
  ...labels
}: Pick<ComponentProps<'button'>, 'aria-label' | 'aria-labelledby'> & {
  destination: string
  onDestinationChange: (destination: string) => void
  templates: Templates
  disabled?: boolean
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const matches = matchUtmTemplates(utmEntries(destination), templates.items)
  const current = matches.find((template) => template.id === picked) ?? matches.at(0)
  const options = templates.items.map((template) => ({ value: template.id, label: template.name }))
  return (
    <Select
      items={options}
      value={current?.id ?? null}
      disabled={disabled || templates.isPending || !templates.items.length}
      onValueChange={(id) => {
        const template = templates.items.find((item) => item.id === id)
        if (!template) return
        setPicked(template.id)
        if (!matches.includes(template)) onDestinationChange(applyUtmTemplate(destination, template))
      }}
    >
      <SelectTrigger aria-label="UTM template" {...labels}>
        <SelectValue placeholder={placeholderText(templates)} />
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
