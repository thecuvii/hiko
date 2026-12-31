import { useNavigate } from '@tanstack/react-router'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { pluralize } from '@/components/ui/pluralize'
import { domains } from '@/modules/domains/domains'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { CommandEntry } from './command-entry'

// Every domain, to jump to by its address.
export function useDomainCommands(): CommandEntry[] {
  const orgId = useOrganizationId()
  const navigate = useNavigate()
  return domains.useAll().items.map((domain) => ({
    id: `domain:${domain.id}`,
    label: domain.address,
    hint: pluralize(domain.linkCount, 'link'),
    icon: <DomainsIcon />,
    run: () => void navigate({ to: '/org/$orgId/domains/$domainId', params: { orgId, domainId: domain.id } }),
  }))
}
