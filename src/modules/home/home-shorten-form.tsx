import { useState } from 'react'
import { LinksIcon } from '@/components/icons/links-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InputGroup } from '@/components/ui/input-group'
import { InputGroupAddon } from '@/components/ui/input-group-addon'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { domains } from '@/modules/domains/domains'
import { hasExplicitProtocol } from '@/modules/links/has-explicit-protocol'
import { links } from '@/modules/links/links'
import { HomeComposer } from '@/modules/home/blocks/home-composer'
import { HomeComposerActions } from '@/modules/home/blocks/home-composer-actions'
import { HomeComposerDomainTrigger } from '@/modules/home/blocks/home-composer-domain-trigger'

const unavailable = [{ value: '', label: 'No domain ready' }]
const loading = [{ value: '', label: 'Loading domains' }]

// Opens the composer on the chosen domain, starting from the typed URL when there is one. The default
// domain is chosen until another one is picked.
export function HomeShortenForm() {
  const composer = links.useComposer()
  const { choices, pick, isPending } = domains.useLinkTargets()
  const [destination, setDestination] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const domainId = pick(picked)?.id
  const placeholder = isPending ? loading : unavailable
  const options = domainId
    ? choices.map((domain) => ({ value: domain.id, label: domain.address }))
    : placeholder
  return (
    <HomeComposer
      aria-label="Shorten a URL"
      onSubmit={(event) => {
        event.preventDefault()
        if (!domainId) return
        const url = destination.trim()
        // The composer's destination field keeps the protocol apart, so a bare host starts as https.
        composer.open({
          destination: url && !hasExplicitProtocol(url) ? `https://${url}` : url,
          domainId,
        })
        setDestination('')
      }}
    >
      <InputGroup>
        <InputGroupAddon>
          <LinksIcon />
        </InputGroupAddon>
        <Input
          aria-label="Destination URL"
          placeholder="Paste a URL to shorten"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          disabled={!domainId}
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
        />
      </InputGroup>
      <HomeComposerActions>
        <Select
          items={options}
          value={domainId ?? ''}
          disabled={!domainId}
          onValueChange={(next) => {
            if (typeof next === 'string') setPicked(next)
          }}
        >
          <HomeComposerDomainTrigger
            aria-label="Domain"
            lead={domainId ? 'on' : undefined}
            labels={options.map((option) => option.label)}
          >
            <SelectValue />
          </HomeComposerDomainTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" variant="primary" disabled={!domainId}>
          Shorten
        </Button>
      </HomeComposerActions>
    </HomeComposer>
  )
}
