import { AddIcon } from '@/components/icons/add-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { domains } from '@/modules/domains/domains'
import { links } from '@/modules/links/links'
import { organizations } from '@/modules/organizations/organizations'
import type { CommandEntry } from './command-entry'
import { urlFromQuery } from './url-from-query'

// A new link in the composer, on the open domain when it serves links; a typed URL comes first, ready to
// shorten.
export function useCreateCommands(query: string, domainId: string | undefined): CommandEntry[] {
  const canEdit = organizations.useCan('links:write')
  const composer = links.useComposer()
  const domain = domains.useAll().items.find((item) => item.id === domainId && item.serving)
  if (!canEdit) return []
  const url = urlFromQuery(query)
  return [
    ...(url
      ? [
          {
            id: 'create:shorten',
            label: `Shorten ${url}`,
            hint: domain && `on ${domain.address}`,
            icon: <LinksIcon />,
            run: () => composer.open({ destination: url, domainId: domain?.id }),
          },
        ]
      : []),
    {
      id: 'create:link',
      label: 'New link',
      hint: domain && `on ${domain.address}`,
      icon: <AddIcon />,
      keywords: 'create shorten short link add',
      run: () => composer.open({ domainId: domain?.id }),
    },
  ]
}
