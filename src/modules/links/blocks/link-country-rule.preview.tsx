import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { space } from '@/styles/tokens.stylex'
import { LinkCountryRule } from './link-country-rule'
import { LinkCountryLabel } from './link-country-label'
import { LinkCountryRuleCountry } from './link-country-rule-country'
import { LinkCountryRuleDestination } from './link-country-rule-destination'

const countries = [
  { value: 'DE', label: 'Germany (DE)' },
  { value: 'JP', label: 'Japan (JP)' },
]

const rules = [
  { country: 'DE', destination: 'https://www.example.com/de', error: null },
  {
    country: 'JP',
    destination: 'not a url',
    error: 'Enter a full http:// or https:// URL without a username or password.',
  },
]

// A country rule as it opens under its node, valid and with an invalid destination.
export default function LinkCountryRulePreview() {
  return (
    <Card xstyle={styles.panel}>
      {rules.map((rule) => (
        <LinkCountryRule key={rule.country}>
          <LinkCountryRuleCountry>
            <Field>
              <FieldLabel nativeLabel={false}>Country</FieldLabel>
              <Select items={countries} defaultValue={rule.country}>
                <SelectTrigger aria-label="Country">
                  <SelectValue>
                    {(value: string) => (
                      <LinkCountryLabel code={value}>
                        {countries.find((country) => country.value === value)?.label ?? value}
                      </LinkCountryLabel>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.value} value={country.value}>
                      <LinkCountryLabel code={country.value}>{country.label}</LinkCountryLabel>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </LinkCountryRuleCountry>
          <LinkCountryRuleDestination>
            <Field invalid={Boolean(rule.error)}>
              <FieldLabel>Destination URL</FieldLabel>
              <Input
                type="url"
                defaultValue={rule.destination}
                aria-invalid={Boolean(rule.error) || undefined}
              />
              <FieldDescription>Visitors from other countries use the default destination.</FieldDescription>
              {rule.error && <FieldDescription tone="error">{rule.error}</FieldDescription>}
            </Field>
          </LinkCountryRuleDestination>
        </LinkCountryRule>
      ))}
    </Card>
  )
}

// The width of a node panel.
const styles = stylex.create({
  panel: { width: 'min(560px, 100%)', padding: space.lg, gap: space.xl, boxSizing: 'border-box' },
})
