import { Link } from '@tanstack/react-router'
import { BackLink } from '@/components/layout/back-link'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'

export function LinksBackLink() {
  return (
    <BackLink render={<Link to="/org/$orgId/links" params={{ orgId: useOrganizationId() }} />}>
      Links
    </BackLink>
  )
}
