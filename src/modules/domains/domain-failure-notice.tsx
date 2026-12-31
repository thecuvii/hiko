import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { RelativeTime } from '@/components/ui/relative-time'
import { session } from '@/modules/auth/session'
import { organizations } from '@/modules/organizations/organizations'
import { DomainFailure } from './blocks/domain-failure'
import { DomainFailureFix } from './blocks/domain-failure-fix'
import { DomainFailureSummary } from './blocks/domain-failure-summary'
import { CheckDomainButton } from './check-domain-button'
import { domainFailureImpact } from './domain-failure-impact'
import { domains } from './domains'
import { RetryDomainDeletion } from './retry-domain-deletion'

// What broke on a connection, since when and what it costs, then the fix for whoever can apply it.
// Everyone else sees who it is waiting on. A `branch` continues its path's line among several.
export function DomainFailureNotice({ id, branch = false }: { id: string; branch?: boolean }) {
  const domain = domains.useOne(id)
  const canEdit = organizations.useCan('domains:write')
  const instanceAdmin = session.useUser()?.instanceAdmin ?? false
  const issue = domain?.issue
  if (!domain || !issue) return null
  const canFix = issue.fixedBy === 'instance' ? instanceAdmin : canEdit
  return (
    <DomainFailure branch={branch}>
      <DomainFailureSummary>
        {domainFailureImpact(domain)}
        {domain.failingSince !== null && (
          <>
            {' '}
            First failed <RelativeTime value={domain.failingSince} />.
          </>
        )}
      </DomainFailureSummary>
      <span>{issue.cause}</span>
      <DomainFailureFix>
        {canFix ? (
          issue.record ? (
            <>
              <span>Fix: add {issue.record.type}</span>
              <Code>{issue.record.name}</Code>
              <span>→</span>
              <Code>{issue.record.value}</Code>
              <CopyButton value={issue.record.value} label={`Copy ${issue.record.type} value`} />
            </>
          ) : (
            <span>Fix: {issue.fix}</span>
          )
        ) : (
          <span>
            Ask {issue.fixedBy === 'instance' ? 'an instance administrator' : 'an organization administrator'}{' '}
            to fix this.
          </span>
        )}
        {canEdit &&
          (domain.state === 'deleting' ? (
            <RetryDomainDeletion id={id} size="sm" />
          ) : (
            <CheckDomainButton id={id} size="sm" />
          ))}
      </DomainFailureFix>
    </DomainFailure>
  )
}
