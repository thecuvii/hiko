import { useState } from 'react'
import { TagIcon } from '@/components/icons/tag-icon'
import { pluralize } from '@/components/ui/pluralize'
import { links } from '@/modules/links/links'
import { normalizeTags } from '@/modules/links/normalize-tags'
import { CommandChoices } from './command-choices'
import { matchesQuery } from './matches-query'
import { useCommandPalette } from './use-command-palette'

// Picks the tag to add: one already in use, or the typed name as a new tag.
export function CommandTagStep({ context, initialQuery = '' }: { context: string; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery)
  const palette = useCommandPalette()
  const facets = links.useFacets()
  const typed = normalizeTags([query])[0]
  const review = (tag: string) =>
    palette.go({ kind: 'review', command: { action: 'tag', tag }, back: { kind: 'tag' } })
  const icon = <TagIcon />
  const fresh =
    typed && typed.length <= 32 && !facets.tags.some((item) => item.tag === typed)
      ? [{ id: 'tag:new', label: `New tag “${typed}”`, icon, stays: true, run: () => review(typed) }]
      : []
  const existing = facets.tags
    .filter((item) => matchesQuery(item.tag, query))
    .map(({ tag, count }) => ({
      id: `tag:${tag}`,
      label: tag,
      hint: pluralize(count, 'link'),
      icon,
      stays: true,
      run: () => review(tag),
    }))
  return (
    <CommandChoices
      icon={icon}
      label="Tag to add"
      placeholder="Type a tag name"
      context={context}
      groups={[
        { label: 'Create', items: fresh },
        { label: 'Tags', items: existing },
      ].filter((group) => group.items.length)}
      query={query}
      onQueryChange={setQuery}
      nested
    />
  )
}
