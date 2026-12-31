import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { errorMessage } from '@/components/ui/error-message'
import { List } from '@/components/ui/list'
import { DomainsSkeleton } from './blocks/domains-skeleton'
import { ConnectDomainButton } from './connect-domain-button'
import { DomainGroupItem } from './domain-group-item'
import { domains } from './domains'
import { DomainsEmpty } from './domains-empty'

// Hostnames, the paths connected on each and the links under them, with each connection's health.
export function DomainsPanel() {
  const { groups, isPending, error } = domains.useGroups()
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Domains</PageHeaderTitle>
        </PageHeaderHeading>
        <PageHeaderActions>
          <ConnectDomainButton />
        </PageHeaderActions>
      </PageHeader>
      {error && (
        <Alert>
          <AlertDescription>{errorMessage(error)}</AlertDescription>
        </Alert>
      )}
      {isPending ? (
        <DomainsSkeleton />
      ) : groups.length === 0 ? (
        <DomainsEmpty />
      ) : (
        <List aria-label="Domains">
          {groups.map((group) => (
            <DomainGroupItem key={group.hostname} hostname={group.hostname} ids={group.ids} />
          ))}
        </List>
      )}
    </>
  )
}
