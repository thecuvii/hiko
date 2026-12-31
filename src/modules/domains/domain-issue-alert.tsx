import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { RelativeTime } from '@/components/ui/relative-time'
import { session } from '@/modules/auth/session'
import { organizations } from '@/modules/organizations/organizations'
import { domainFailureImpact } from './domain-failure-impact'
import { domains } from './domains'

// People who can fix the issue see how; everyone else sees whom to ask.
export function DomainIssueAlert({ id }: { id: string }) {
  const domain = domains.useOne(id)
  const canEdit = organizations.useCan('domains:write')
  const instanceAdmin = session.useUser()?.instanceAdmin ?? false
  const issue = domain?.issue
  if (!issue) return null
  const canFix = issue.fixedBy === 'instance' ? instanceAdmin : canEdit
  const owner = issue.fixedBy === 'instance' ? 'an instance administrator' : 'an organization administrator'
  return (
    <Alert tone="warning">
      <AlertDescription>
        {canFix ? `${issue.cause} ${issue.fix}` : `${issue.cause} Ask ${owner} to fix this.`}{' '}
        {domainFailureImpact(domain)}
        {domain.failingSince !== null && (
          <>
            {' '}
            First failed <RelativeTime value={domain.failingSince} />.
          </>
        )}
      </AlertDescription>
    </Alert>
  )
}
