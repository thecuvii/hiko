import { useState } from 'react'
import { UntagIcon } from '@/components/icons/untag-icon'
import { links } from '@/modules/links/links'
import { CommandChoices } from './command-choices'
import { matchesQuery } from './matches-query'
import { useCommandPalette } from './use-command-palette'

// Picks the tag to remove among those the links in context carry, with how many carry it.
export function CommandUntagStep({
  ids,
  context,
  initialQuery = '',
}: {
  ids: string[]
  context: string
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const palette = useCommandPalette()
  const records = links.useMany(ids)
  const tags = [...new Set(records.flatMap((link) => link.tags))].sort()
  const items = tags
    .filter((tag) => matchesQuery(tag, query))
    .map((tag) => ({
      id: `untag:${tag}`,
      label: tag,
      hint: `on ${records.filter((link) => link.tags.includes(tag)).length} of ${records.length}`,
      icon: <UntagIcon />,
      stays: true,
      run: () => palette.go({ kind: 'review', command: { action: 'untag', tag }, back: { kind: 'untag' } }),
    }))
  return (
    <CommandChoices
      icon={<UntagIcon />}
      label="Tag to remove"
      placeholder={tags.length ? 'Type a tag name' : 'These links have no tags'}
      context={context}
      groups={items.length ? [{ label: 'Tags on these links', items }] : []}
      query={query}
      onQueryChange={setQuery}
      nested
    />
  )
}
