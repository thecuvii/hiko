import * as stylex from '@stylexjs/stylex'
import { SuggestCodeIcon } from '@/components/icons/suggest-code-icon'
import { Button } from '@/components/ui/button'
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
import { LinkShortCode } from './link-short-code'
import { LinkShortCodeDomain } from './link-short-code-domain'
import { LinkShortCodeSeparator } from './link-short-code-separator'

const domains = [
  { value: 'go', label: 'go.example.com' },
  { value: 'docs', label: 'example.com/docs' },
]

const states = [
  { slug: 'launch', tone: 'success', text: 'Available.' },
  { slug: 'pricing', tone: 'error', text: 'Already used on this domain.' },
  { slug: '', tone: 'neutral', text: 'Leave blank to generate a short code.' },
] as const

// The short link field, as the composer and the short link node show it, in each check state.
export default function LinkShortCodePreview() {
  return (
    <Card xstyle={styles.dialog}>
      {states.map((state) => (
        <Field key={state.text}>
          <FieldLabel nativeLabel={false}>Short link</FieldLabel>
          <LinkShortCode>
            <LinkShortCodeDomain>
              <Select items={domains} defaultValue="go">
                <SelectTrigger aria-label="Domain">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {domains.map((domain) => (
                    <SelectItem key={domain.value} value={domain.value}>
                      {domain.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </LinkShortCodeDomain>
            <LinkShortCodeSeparator />
            <Input aria-label="Short code" placeholder="launch" defaultValue={state.slug} />
            <Button size="icon" aria-label="Suggest a short code">
              <SuggestCodeIcon />
            </Button>
          </LinkShortCode>
          <FieldDescription tone={state.tone}>{state.text}</FieldDescription>
        </Field>
      ))}
    </Card>
  )
}

// The width of a node panel or the composer's form column.
const styles = stylex.create({
  dialog: { width: 'min(460px, 100%)', padding: space.xl, boxSizing: 'border-box' },
})
