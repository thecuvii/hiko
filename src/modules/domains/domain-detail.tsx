import { DefaultDestinationIcon } from '@/components/icons/default-destination-icon'
import { Navigate } from '@tanstack/react-router'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderMeta } from '@/components/layout/page-header-meta'
import { PageHeaderSeparator } from '@/components/layout/page-header-separator'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Section } from '@/components/layout/section'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Badge } from '@/components/ui/badge'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { DomainActions } from './domain-actions'
import { DomainCheckHistory } from './domain-check-history'
import { DomainFallbackForm } from './domain-fallback-form'
import { DomainIssueAlert } from './domain-issue-alert'
import { DomainSetup } from './domain-setup'
import { DomainStateLabel } from './domain-state-label'
import { DomainUsage } from './domain-usage'
import { DomainsBackLink } from './domains-back-link'
import { domains } from './domains'

export function DomainDetail({ id }: { id: string }) {
  const organizationId = useOrganizationId()
  // The route loads domains first; deletion can remove it before dialog callbacks run.
  const domain = domains.useOne(id)
  if (!domain) return <Navigate to="/org/$orgId/domains" params={{ orgId: organizationId }} replace />
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <DomainsBackLink />
          <PageHeaderSeparator />
          <PageHeaderTitle>{domain.address}</PageHeaderTitle>
          <PageHeaderMeta>
            <DomainStateLabel domain={domain} />
            {domain.isDefault && <Badge>Default</Badge>}
          </PageHeaderMeta>
        </PageHeaderHeading>
        <PageHeaderActions>
          <DomainActions id={id} />
        </PageHeaderActions>
      </PageHeader>
      <DomainIssueAlert id={id} />
      {domain.state === 'paused' && (
        <Alert tone="neutral">
          <AlertDescription>
            This domain is paused. Its links stop redirecting until you resume it.
          </AlertDescription>
        </Alert>
      )}
      {domain.state === 'example' ? (
        <Alert tone="neutral">
          <AlertDescription>
            This example domain and its links show how Hiko works. They never redirect. Delete them when you
            are ready, and connect your own domain to publish links.
          </AlertDescription>
        </Alert>
      ) : (
        <DomainSetup id={id} />
      )}
      {domain.state !== 'example' && <DomainCheckHistory id={id} />}
      {domain.state !== 'setup' && <DomainUsage id={id} />}
      {domain.state !== 'example' && domain.state !== 'deleting' && (
        <Section>
          <SectionHeader>
            <SectionTitle icon={<DefaultDestinationIcon />}>Fallback</SectionTitle>
          </SectionHeader>
          <DomainFallbackForm id={id} />
        </Section>
      )}
    </>
  )
}
