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
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { actorLabel } from '@/modules/audit/actor-label'
import { domains } from '@/modules/domains/domains'
import { activeLinkFilters } from './active-link-filters'
import { LinkFiltersCheckboxGroup } from './blocks/link-filters-checkbox-group'
import { LinkFiltersOption } from './blocks/link-filters-option'
import { LinkFiltersOptionCount } from './blocks/link-filters-option-count'
import { LinkFiltersContent } from './blocks/link-filters-content'
import { LinkFiltersEmpty } from './blocks/link-filters-empty'
import { LinkFiltersTab } from './blocks/link-filters-tab'
import { LinkFiltersTabIcon } from './blocks/link-filters-tab-icon'
import { LinkFiltersTabLabel } from './blocks/link-filters-tab-label'
import { LinkFiltersTabs } from './blocks/link-filters-tabs'
import { LinkFiltersFooter } from './blocks/link-filters-footer'
import { LinkFiltersOptions } from './blocks/link-filters-options'
import { LinkFiltersPanel } from './blocks/link-filters-panel'
import { FilterRadios } from './filter-radios'
import type { LinkFilter } from './link.schema'
import { links } from './links'

const statuses = [
  { value: 'all', label: 'Not archived' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'archived', label: 'Archived' },
] as const

// Pick a filter on the left, set its value on the right.
export function LinkFilters({
  filter,
  onChange,
}: {
  filter: LinkFilter
  onChange: (next: Partial<LinkFilter>) => void
}) {
  const domainOptions = domains.useOptions('All domains')
  const facets = links.useFacets()
  const creators = [
    { value: '', label: 'Anyone' },
    ...facets.creators.map((creator) => ({ value: creator.id, label: actorLabel(creator) })),
  ]
  const chosenTags = filter.tags ?? []
  const [pane, setPane] = useState<'domain' | 'status' | 'tags' | 'creator'>('domain')
  const active = activeLinkFilters(filter)
  const fields = [
    { key: 'domain', label: 'Domain', Icon: DomainsIcon, set: active.domain },
    { key: 'status', label: 'Status', Icon: StatusIcon, set: active.status },
    { key: 'tags', label: 'Tags', Icon: TagIcon, set: active.tags },
    { key: 'creator', label: 'Created by', Icon: PersonIcon, set: active.creator },
  ] as const
  const count = fields.filter((field) => field.set).length
  return (
    <Popover>
      <PopoverTrigger render={<ToolbarButton render={<Button />} />}>
        <FilterIcon />
        Filters
        {count > 0 && <Badge tone="primary">{count}</Badge>}
      </PopoverTrigger>
      <LinkFiltersContent align="start">
        <LinkFiltersPanel>
          <LinkFiltersTabs>
            {fields.map(({ key, label, Icon, set }) => (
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
            ))}
            {count > 0 && (
              <LinkFiltersFooter>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onChange({ domainId: undefined, status: 'all', tags: [], creator: undefined })
                  }
                >
                  Clear all
                </Button>
              </LinkFiltersFooter>
            )}
          </LinkFiltersTabs>
          <LinkFiltersOptions>
            {pane === 'domain' && (
              <FilterRadios
                label="Domain"
                options={domainOptions}
                value={filter.domainId ?? ''}
                onChange={(value) => onChange({ domainId: value || undefined })}
              />
            )}
            {pane === 'status' && (
              <FilterRadios
                label="Status"
                options={statuses}
                value={filter.status ?? 'all'}
                onChange={(value) => {
                  const status = statuses.find((option) => option.value === value)?.value
                  if (status) onChange({ status })
                }}
              />
            )}
            {pane === 'tags' &&
              (facets.tags.length ? (
                <LinkFiltersCheckboxGroup role="group" aria-label="Tags">
                  {facets.tags.map(({ tag, count: uses }) => (
                    <LinkFiltersOption key={tag}>
                      <Checkbox
                        checked={chosenTags.includes(tag)}
                        onCheckedChange={(checked) =>
                          onChange({
                            tags: checked ? [...chosenTags, tag] : chosenTags.filter((item) => item !== tag),
                          })
                        }
                      />
                      {tag}
                      <LinkFiltersOptionCount>{uses}</LinkFiltersOptionCount>
                    </LinkFiltersOption>
                  ))}
                </LinkFiltersCheckboxGroup>
              ) : (
                <LinkFiltersEmpty>No tags yet</LinkFiltersEmpty>
              ))}
            {pane === 'creator' && (
              <FilterRadios
                label="Created by"
                options={creators}
                value={filter.creator ?? ''}
                onChange={(value) => onChange({ creator: value || undefined })}
              />
            )}
          </LinkFiltersOptions>
        </LinkFiltersPanel>
      </LinkFiltersContent>
    </Popover>
  )
}
