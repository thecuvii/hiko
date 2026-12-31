import { useId } from 'react'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { LinkCountryLabel } from '@/modules/links/blocks/link-country-label'
import { LinkCountryRule } from '@/modules/links/blocks/link-country-rule'
import { LinkCountryRuleCountry } from '@/modules/links/blocks/link-country-rule-country'
import { LinkCountryRuleDestination } from '@/modules/links/blocks/link-country-rule-destination'
import { countryCodes } from './country-codes'
import type { CountryRuleRow } from './link-draft'
import { LinkUrlField } from './link-url-field'

const names = new Intl.DisplayNames(['en'], { type: 'region' })
const countries = countryCodes.map((code) => ({ value: code, label: `${names.of(code) ?? code} (${code})` }))

// One country rule, as it opens under its node: the country, which no other rule may take, and where its
// visitors go.
export function LinkCountryRuleEditor({
  row,
  taken,
  onChange,
}: {
  row: CountryRuleRow
  // Countries other rules already send elsewhere.
  taken: readonly string[]
  onChange: (patch: Partial<Omit<CountryRuleRow, 'id'>>) => void
}) {
  const id = useId()
  const options = countries.filter(
    (country) => country.value === row.country || !taken.includes(country.value),
  )
  return (
    <LinkCountryRule>
      <LinkCountryRuleCountry>
        <Field>
          <FieldLabel id={`${id}-country-label`} nativeLabel={false}>
            Country
          </FieldLabel>
          <Select
            items={options}
            value={row.country}
            onValueChange={(country) => {
              if (country) onChange({ country })
            }}
          >
            <SelectTrigger id={`${id}-country`} aria-labelledby={`${id}-country-label`}>
              <SelectValue>
                <LinkCountryLabel code={row.country}>
                  {countries.find((country) => country.value === row.country)?.label ?? row.country}
                </LinkCountryLabel>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <LinkCountryLabel code={option.value}>{option.label}</LinkCountryLabel>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </LinkCountryRuleCountry>
      <LinkCountryRuleDestination>
        <LinkUrlField
          label={`${names.of(row.country) ?? row.country} destination`}
          placeholder="https://example.com/country"
          description="Visitors from other countries use the default destination"
          value={row.destination}
          onChange={(destination) => onChange({ destination })}
        />
      </LinkCountryRuleDestination>
    </LinkCountryRule>
  )
}
