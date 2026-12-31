import { useNavigate } from '@tanstack/react-router'
import { LinksIcon } from '@/components/icons/links-icon'
import { links } from '@/modules/links/links'
import { shortLabel } from '@/modules/links/short-label'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { CommandEntry } from './command-entry'

// The first links the server matches by slug, title or destination; the newest ones without a search.
export function useLinkCommands(search: string): CommandEntry[] {
  const orgId = useOrganizationId()
  const navigate = useNavigate()
  const { ids } = links.useAll({ search: search || undefined, pageSize: 25 })
  return links.useMany(ids.slice(0, 5)).map((link) => ({
    id: `link:${link.id}`,
    label: shortLabel(link),
    hint: link.title || link.destination,
    icon: <LinksIcon />,
    run: () => void navigate({ to: '/org/$orgId/links/$linkId', params: { orgId, linkId: link.id } }),
  }))
}
