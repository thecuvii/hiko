import { useLayoutEffect, useState } from 'react'
import { SearchIcon } from '@/components/icons/search-icon'
import { Input } from '@/components/ui/input'
import { InputGroup } from '@/components/ui/input-group'
import { InputGroupAddon } from '@/components/ui/input-group-addon'
import { ToolbarInput } from '@/components/ui/toolbar-input'
import { useDebouncedCallback } from '@/components/ui/use-debounced-callback'
import { LinkToolbarSearch } from './blocks/link-toolbar-search'
import type { LinkFilter } from './link.schema'

const identity = (filter: LinkFilter) =>
  JSON.stringify([
    filter.search ?? '',
    filter.domainId ?? '',
    filter.tags ?? [],
    filter.creator ?? '',
    filter.status ?? 'all',
    filter.sort ?? 'newest',
    filter.page ?? 1,
    filter.pageSize ?? 25,
  ])

// Typing updates the list once it pauses.
export function LinkSearch({
  filter,
  onChange,
}: {
  filter: LinkFilter
  onChange: (value: string) => Promise<void>
}) {
  const value = filter.search ?? ''
  const source = identity(filter)
  const [buffer, setBuffer] = useState(() => ({
    source,
    draft: value,
    submitted: [] as { target: string }[],
    reset: 0,
  }))
  const { schedule: commit, cancel } = useDebouncedCallback((next: string) => {
    const target = identity({ ...filter, search: next || undefined, page: 1 })
    if (target === (buffer.submitted.at(-1)?.target ?? buffer.source)) return
    const request = { target }
    setBuffer((current) => ({ ...current, submitted: [...current.submitted, request] }))
    const settle = (success: boolean) =>
      setBuffer((current) => {
        const latest = current.submitted.at(-1)
        return {
          ...current,
          // Same-location navigation can finish without changing props. Retire canceled predecessors too.
          submitted:
            latest?.target === current.source
              ? []
              : current.submitted.filter((item) => item !== request || (success && item === latest)),
        }
      })
    void onChange(next).then(
      () => settle(true),
      () => settle(false),
    )
  }, 250)
  if (buffer.source !== source) {
    const acknowledged = buffer.submitted.map((request) => request.target).lastIndexOf(source)
    setBuffer({
      source,
      // Acknowledging our URL write must not replace text typed while navigation was pending.
      draft: acknowledged >= 0 ? buffer.draft : value,
      submitted: acknowledged >= 0 ? buffer.submitted.slice(acknowledged + 1) : [],
      reset: buffer.reset + (acknowledged < 0 ? 1 : 0),
    })
  }
  // External navigation owns the search again; an old timer must not restore the previous filter.
  useLayoutEffect(() => cancel(), [cancel, buffer.reset])
  return (
    <LinkToolbarSearch>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <ToolbarInput
          render={
            <Input
              type="search"
              aria-label="Search links"
              placeholder="Search slug, title or destination"
              value={buffer.draft}
              onValueChange={(next) => {
                setBuffer((current) => ({ ...current, draft: next }))
                commit(next.trim())
              }}
            />
          }
        />
      </InputGroup>
    </LinkToolbarSearch>
  )
}
