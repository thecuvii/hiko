import { Link } from '@tanstack/react-router'
import { BackLink } from '@/components/layout/back-link'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'

export function DomainsBackLink() {
  return (
    <BackLink render={<Link to="/org/$orgId/domains" params={{ orgId: useOrganizationId() }} />}>
      Domains
    </BackLink>
  )
}
