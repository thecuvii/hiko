import { DomainsIcon } from '@/components/icons/domains-icon'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { organizations } from '@/modules/organizations/organizations'
import { domains } from './domains'

// People who may connect see why they cannot when the instance offers no way to.
export function DomainsEmpty() {
  const canEdit = organizations.useCan('domains:write')
  const unavailable = domains.useMethods().length === 0
  return (
    <Card>
      <EmptyState>
        <EmptyStateIcon>
          <DomainsIcon />
        </EmptyStateIcon>
        <EmptyStateTitle>No domains yet</EmptyStateTitle>
        <EmptyStateDescription>
          {canEdit && unavailable
            ? 'This instance has no connection method configured. Ask an instance administrator.'
            : 'Connect a domain to start creating short links.'}
        </EmptyStateDescription>
      </EmptyState>
    </Card>
  )
}
