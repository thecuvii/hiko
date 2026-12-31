import { DomainsIcon } from '@/components/icons/domains-icon'
import { PersonIcon } from '@/components/icons/person-icon'
import { StatusIcon } from '@/components/icons/status-icon'
import { TagIcon } from '@/components/icons/tag-icon'
import { pluralize } from '@/components/ui/pluralize'
import { actorLabel } from '@/modules/audit/actor-label'
import { domains } from '@/modules/domains/domains'
import { links } from '@/modules/links/links'
import type { CommandEntry } from './command-entry'
import { useShowLinks } from './use-show-links'

const statuses = [
  { status: 'active', label: 'active' },
  { status: 'expired', label: 'expired' },
  { status: 'archived', label: 'archived' },
] as const

// Opens the Links page filtered by one status, tag, domain or creator.
export function useFilterCommands(): CommandEntry[] {
  const facets = links.useFacets()
  const { items } = domains.useAll()
  const show = useShowLinks()
  const keywords = 'filter links'
  return [
    ...statuses.map(({ status, label }) => ({
      id: `filter:status:${status}`,
      label: `Show ${label} links`,
      hint: 'Status',
      icon: <StatusIcon />,
      keywords: `${keywords} status`,
      run: () => show({ status }),
    })),
    ...facets.tags.map(({ tag, count }) => ({
      id: `filter:tag:${tag}`,
      label: `Show links tagged ${tag}`,
      hint: pluralize(count, 'link'),
      icon: <TagIcon />,
      keywords,
      run: () => show({ tags: tag }),
    })),
    ...items.map((domain) => ({
      id: `filter:domain:${domain.id}`,
      label: `Show links on ${domain.address}`,
      hint: 'Domain',
      icon: <DomainsIcon />,
      keywords,
      run: () => show({ domainId: domain.id }),
    })),
    ...facets.creators.map((creator) => ({
      id: `filter:creator:${creator.id}`,
      label: `Show links created by ${actorLabel(creator)}`,
      hint: 'Creator',
      icon: <PersonIcon />,
      keywords,
      run: () => show({ creator: creator.id }),
    })),
  ]
}
