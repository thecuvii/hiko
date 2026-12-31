import { Link } from '@tanstack/react-router'
import { LinkBrokenIcon } from '@/components/icons/link-broken-icon'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateActions } from '@/components/ui/empty-state-actions'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { LinksBackLink } from './links-back-link'

// A link page whose link was deleted, before it opened or while it was open.
export function LinkGone() {
  const organizationId = useOrganizationId()
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <LinksBackLink />
        </PageHeaderHeading>
      </PageHeader>
      <Card>
        <EmptyState>
          <EmptyStateIcon>
            <LinkBrokenIcon />
          </EmptyStateIcon>
          <EmptyStateTitle>This link no longer exists</EmptyStateTitle>
          <EmptyStateDescription>It was deleted, here or from another session.</EmptyStateDescription>
          <EmptyStateActions>
            <Button
              nativeButton={false}
              render={<Link to="/org/$orgId/links" params={{ orgId: organizationId }} />}
            >
              All links
            </Button>
          </EmptyStateActions>
        </EmptyState>
      </Card>
    </>
  )
}
