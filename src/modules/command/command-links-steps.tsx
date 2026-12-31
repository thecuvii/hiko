import { useSearch } from '@tanstack/react-router'
import { pluralize } from '@/components/ui/pluralize'
import { linkFilterQuery } from '@/modules/links/link-filter-query'
import { links } from '@/modules/links/links'
import { CommandSteps } from './command-steps'
import type { CommandStep } from './command-step'

// On the Links page the context is the checked links among those the page shows, read from the same cached
// list, so links that left it after a filter change or an archive are never acted on.
export function CommandLinksSteps({ step }: { step: CommandStep }) {
  const search = useSearch({ from: '/org/$orgId/links/' })
  const { selected } = links.useSelection(links.useAll(linkFilterQuery(search)).ids)
  return (
    <CommandSteps
      step={step}
      context={{
        ids: selected,
        label: selected.length ? pluralize(selected.length, 'selected link') : 'Links',
        page: 'Links',
      }}
    />
  )
}
