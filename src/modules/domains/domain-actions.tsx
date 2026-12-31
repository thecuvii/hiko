import { organizations } from '@/modules/organizations/organizations'
import { CheckDomainButton } from './check-domain-button'
import { DomainMenu } from './domain-menu'
import { domains } from './domains'
import { RetryDomainDeletion } from './retry-domain-deletion'

export function DomainActions({ id }: { id: string }) {
  const canEdit = organizations.useCan('domains:write')
  const state = domains.useOne(id)?.state
  if (!canEdit) return null
  if (state === 'deleting') return <RetryDomainDeletion id={id} />
  return (
    <>
      {state !== 'example' && <CheckDomainButton id={id} />}
      <DomainMenu id={id} />
    </>
  )
}
