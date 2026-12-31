import { Link } from '@tanstack/react-router'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { domains } from '@/modules/domains/domains'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { InboxItem } from './blocks/inbox-item'
import { InboxTitle } from './blocks/inbox-title'

// A domain whose last DNS, certificate or provider check failed; its page says how to fix it.
export function InboxDomain({ id }: { id: string }) {
  const organizationId = useOrganizationId()
  const domain = domains.useOne(id)
  if (!domain) return null
  return (
    <InboxItem
      tag="DNS"
      tone="error"
      render={<Link to="/org/$orgId/domains/$domainId" params={{ orgId: organizationId, domainId: id }} />}
    >
      <InboxTitle>{domain.address}</InboxTitle>
      <ListItemDescription>
        {domain.issue?.cause ?? 'The last check failed.'}
        {domain.serving ? ' Links keep working meanwhile.' : ' Its links do not redirect.'}
      </ListItemDescription>
    </InboxItem>
  )
}
