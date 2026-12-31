import { DomainState } from './blocks/domain-state'
import { domainStates } from './domain-states'
import type { DomainView } from './domain-view'

// A connection's state; a failing one names what broke.
export function DomainStateLabel({ domain }: { domain: Pick<DomainView, 'state' | 'issue'> }) {
  const { tone, label, icon: Icon } = domainStates[domain.state]
  return (
    <DomainState tone={tone}>
      <Icon />
      {domain.state === 'attention' && domain.issue ? domain.issue.label : label}
    </DomainState>
  )
}
