import * as stylex from '@stylexjs/stylex'
import { LinksIcon } from '@/components/icons/links-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InputGroup } from '@/components/ui/input-group'
import { InputGroupAddon } from '@/components/ui/input-group-addon'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { space } from '@/styles/tokens.stylex'
import { HomeComposer } from './home-composer'
import { HomeComposerActions } from './home-composer-actions'
import { HomeComposerDomainTrigger } from './home-composer-domain-trigger'

const several = [
  { value: 'go', label: 'go.example.com' },
  { value: 'path', label: 'example.org/go' },
  { value: 'long', label: 'links.example-company.com' },
]
const one = [{ value: 'go', label: 'go.example.com' }]
const unavailable = [{ value: '', label: 'No domain ready' }]

// Several domains, where the trigger keeps the width of the longest; one domain; and none ready yet.
export default function HomeComposerPreview() {
  return (
    <div {...stylex.props(styles.stack)}>
      <Composer domains={several} />
      <Composer domains={one} />
      <Composer domains={unavailable} disabled />
    </div>
  )
}

function Composer({
  domains,
  disabled = false,
}: {
  domains: Array<{ value: string; label: string }>
  disabled?: boolean
}) {
  return (
    <HomeComposer aria-label="Shorten a URL" onSubmit={(event) => event.preventDefault()}>
      <InputGroup>
        <InputGroupAddon>
          <LinksIcon />
        </InputGroupAddon>
        <Input aria-label="Destination URL" placeholder="Paste a URL to shorten" disabled={disabled} />
      </InputGroup>
      <HomeComposerActions>
        <Select items={domains} defaultValue={domains[0]?.value} disabled={disabled}>
          <HomeComposerDomainTrigger
            aria-label="Domain"
            lead={disabled ? undefined : 'on'}
            labels={domains.map((domain) => domain.label)}
          >
            <SelectValue />
          </HomeComposerDomainTrigger>
          <SelectContent>
            {domains.map((domain) => (
              <SelectItem key={domain.value} value={domain.value}>
                {domain.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" variant="primary" disabled={disabled}>
          Shorten
        </Button>
      </HomeComposerActions>
    </HomeComposer>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', gap: space.xl },
})
