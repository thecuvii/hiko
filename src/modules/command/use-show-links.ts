import { useNavigate, useSearch } from '@tanstack/react-router'
import { links } from '@/modules/links/links'
import type { LinkStatus } from '@/modules/links/link-status.constants'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'

const none: string[] = []

// Opens the Links page with the given filters. On the Links page the other filters stay; elsewhere the list
// starts unfiltered. Checked links are cleared, as when the page changes a filter itself.
export function useShowLinks() {
  const orgId = useOrganizationId()
  const navigate = useNavigate()
  const current = useSearch({ from: '/org/$orgId/links/', shouldThrow: false })
  const selection = links.useSelection(none)
  return (filter: { status?: LinkStatus; tags?: string; domainId?: string; creator?: string }) => {
    selection.select([])
    void navigate({ to: '/org/$orgId/links', params: { orgId }, search: { ...current, ...filter, page: 1 } })
  }
}
