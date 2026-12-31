import { useState } from 'react'
import { SearchIcon } from '@/components/icons/search-icon'
import { AiSparkIcon } from '@/components/icons/ai-spark-icon'
import { useDebouncedCallback } from '@/components/ui/use-debounced-callback'
import { CommandChoices } from './command-choices'
import type { CommandEntry } from './command-entry'
import type { CommandScope } from './command-scope'
import { matchesQuery } from './matches-query'
import { useCreateCommands } from './use-create-commands'
import { useDomainCommands } from './use-domain-commands'
import { useFilterCommands } from './use-filter-commands'
import { useLinkCommands } from './use-link-commands'
import { useNavigationCommands } from './use-navigation-commands'
import { useSelectionCommands } from './use-selection-commands'
import { useCommandPalette } from './use-command-palette'

const matching = (entries: CommandEntry[], query: string) =>
  entries.filter((entry) => matchesQuery(`${entry.label} ${entry.hint ?? ''} ${entry.keywords ?? ''}`, query))

// Every command in a fixed order of groups. Without a query it offers the context's changes, creating, the
// pages and the newest links; a query adds matching links, domains and Links filters. Text that matches no
// command can be handed to the assistant, the one place in the app that reads natural language.
export function CommandRoot({
  context,
  initialQuery = '',
}: {
  context: CommandScope
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [search, setSearch] = useState(initialQuery.trim())
  const { schedule: commitSearch } = useDebouncedCallback(setSearch, 200)
  const selection = useSelectionCommands(context.ids)
  const create = useCreateCommands(query, context.domainId)
  const pages = useNavigationCommands()
  const found = useLinkCommands(search)
  const domainEntries = useDomainCommands()
  const filters = useFilterCommands()
  const palette = useCommandPalette()
  const typed = query.trim()
  const commands = [
    { label: context.label, items: matching(selection, typed) },
    { label: 'Create', items: matching(create, typed) },
    { label: 'Domains', items: matching(domainEntries, typed) },
    { label: 'Go to', items: matching(pages, typed) },
    { label: 'Filter links', items: matching(filters, typed) },
  ]
  const ask: CommandEntry[] = commands.some((group) => group.items.length)
    ? []
    : [
        {
          id: 'ask',
          label: `Ask: ${typed}`,
          hint: 'Read by the assistant',
          icon: <AiSparkIcon />,
          stays: true,
          run: () => palette.go({ kind: 'ask', text: typed }),
        },
      ]
  const groups = (
    typed
      ? [
          { label: 'Ask', items: ask },
          ...commands.slice(0, 2),
          { label: 'Links', items: search ? found : [] },
          ...commands.slice(2),
        ]
      : [
          { label: context.label, items: selection },
          { label: 'Create', items: create },
          { label: 'Go to', items: pages },
          { label: 'Recent links', items: search ? [] : found },
        ]
  ).filter((group) => group.items.length)
  return (
    <CommandChoices
      icon={<SearchIcon />}
      label="Search or run a command"
      placeholder="Search links, pages and commands, or paste a URL"
      context={context.label}
      groups={groups}
      query={query}
      onQueryChange={(next) => {
        setQuery(next)
        commitSearch(next.trim())
      }}
    />
  )
}
