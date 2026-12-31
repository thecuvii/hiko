import { useState } from 'react'
import { CheckIcon } from '@/components/icons/check-icon'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { FilterIcon } from '@/components/icons/filter-icon'
import { PersonIcon } from '@/components/icons/person-icon'
import { StatusIcon } from '@/components/icons/status-icon'
import { TagIcon } from '@/components/icons/tag-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover } from '@/components/ui/popover'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { Radio } from '@/components/ui/radio'
import { LinkFiltersCheckboxGroup } from './link-filters-checkbox-group'
import { LinkFiltersOption } from './link-filters-option'
import { LinkFiltersOptionCount } from './link-filters-option-count'
import { LinkFiltersRadioGroup } from './link-filters-radio-group'
import { LinkFiltersFooter } from './link-filters-footer'
import { LinkFiltersContent } from './link-filters-content'
import { LinkFiltersEmpty } from './link-filters-empty'
import { LinkFiltersTab } from './link-filters-tab'
import { LinkFiltersTabIcon } from './link-filters-tab-icon'
import { LinkFiltersTabLabel } from './link-filters-tab-label'
import { LinkFiltersTabs } from './link-filters-tabs'
import { LinkFiltersOptions } from './link-filters-options'
import { LinkFiltersPanel } from './link-filters-panel'

const fields = [
  { key: 'domain', label: 'Domain', Icon: DomainsIcon },
  { key: 'status', label: 'Status', Icon: StatusIcon },
  { key: 'tags', label: 'Tags', Icon: TagIcon },
  { key: 'creator', label: 'Created by', Icon: PersonIcon },
] as const

const domains = ['All domains', 'go.example.com', 'example.com/docs']
const tags = [
  { tag: 'launch', count: 12 },
  { tag: 'newsletter', count: 4 },
]

export default function LinkFiltersPreview() {
  const [pane, setPane] = useState<(typeof fields)[number]['key']>('domain')
  const [domain, setDomain] = useState('go.example.com')
  const [chosen, setChosen] = useState(['launch'])
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>
        <FilterIcon />
        Filters
        <Badge tone="primary">2</Badge>
      </PopoverTrigger>
      <LinkFiltersContent align="start">
        <LinkFiltersPanel>
          <LinkFiltersTabs>
            {fields.map(({ key, label, Icon }) => {
              const set = key === 'domain' || key === 'tags'
              return (
                <LinkFiltersTab key={key} aria-pressed={pane === key} onClick={() => setPane(key)}>
                  <LinkFiltersTabIcon variant={set ? 'set' : 'default'}>
                    {set ? <CheckIcon /> : <Icon />}
                  </LinkFiltersTabIcon>
                  <LinkFiltersTabLabel>{label}</LinkFiltersTabLabel>
                  {pane === key && (
                    <LinkFiltersTabIcon>
                      <ChevronRightIcon />
                    </LinkFiltersTabIcon>
                  )}
                </LinkFiltersTab>
              )
            })}
            <LinkFiltersFooter>
              <Button variant="ghost" size="sm">
                Clear all
              </Button>
            </LinkFiltersFooter>
          </LinkFiltersTabs>
          <LinkFiltersOptions>
            {pane === 'tags' ? (
              <LinkFiltersCheckboxGroup role="group" aria-label="Tags">
                {tags.map(({ tag, count }) => (
                  <LinkFiltersOption key={tag}>
                    <Checkbox
                      checked={chosen.includes(tag)}
                      onCheckedChange={(checked) =>
                        setChosen((current) =>
                          checked ? [...current, tag] : current.filter((item) => item !== tag),
                        )
                      }
                    />
                    {tag}
                    <LinkFiltersOptionCount>{count}</LinkFiltersOptionCount>
                  </LinkFiltersOption>
                ))}
              </LinkFiltersCheckboxGroup>
            ) : pane === 'creator' ? (
              <LinkFiltersEmpty>No one else creates links here yet</LinkFiltersEmpty>
            ) : (
              <LinkFiltersRadioGroup aria-label="Domain" value={domain} onValueChange={setDomain}>
                {domains.map((item) => (
                  <LinkFiltersOption key={item}>
                    <Radio value={item} />
                    {item}
                  </LinkFiltersOption>
                ))}
              </LinkFiltersRadioGroup>
            )}
          </LinkFiltersOptions>
        </LinkFiltersPanel>
      </LinkFiltersContent>
    </Popover>
  )
}
