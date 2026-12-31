import { useId } from 'react'
import { CountryIcon } from '@/components/icons/country-icon'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { countryCodes } from './country-codes'
import type { CountryRuleRow } from './link-draft'
import { LinkRouteUrlField } from './link-route-url-field'
import { routeCountryLabel } from './route-country-label'
import { RouteInspectorField } from '@/modules/links/blocks/route-inspector-field'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'

const names = new Intl.DisplayNames(['en'], { type: 'region' })
const countries = countryCodes.map((code) => ({
  value: code,
  label: `${routeCountryLabel(code)} ${names.of(code) ?? code}`,
}))

export function LinkRouteCountryField({
  row,
  taken,
  onChange,
}: {
  row: CountryRuleRow
  taken: readonly string[]
  onChange: (patch: Partial<Omit<CountryRuleRow, 'id'>>) => void
}) {
  const id = useId()
  const takenCountries = new Set(taken)
  const options = countries.filter(
    (country) => country.value === row.country || !takenCountries.has(country.value),
  )
  return (
    <>
      <RouteInspectorSection title="Match">
        <RouteInspectorField
          label="Country"
          icon={<CountryIcon />}
          labelId={`${id}-label`}
          nativeLabel={false}
        >
          <Select
            items={options}
            value={row.country}
            onValueChange={(country) => {
              if (country) onChange({ country })
            }}
          >
            <SelectTrigger id={id} aria-labelledby={`${id}-label`}>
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
        </RouteInspectorField>
      </RouteInspectorSection>
      <RouteInspectorSection title="Destination">
        <LinkRouteUrlField
          label={`${names.of(row.country) ?? row.country} destination`}
          value={row.destination}
          placeholder="https://example.com/country"
          onChange={(destination) => onChange({ destination })}
        />
      </RouteInspectorSection>
    </>
  )
}
