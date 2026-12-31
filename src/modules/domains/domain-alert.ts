import type { AttentionAlert } from '@/modules/notifications/attention-alert'
import type { Domain } from './domain.repository.server'
import { domainAddress } from './domain-address'
import { domainIssues } from './domain-issues'
import { domainReady } from './domain-ready'
import { transientDomainErrors } from './transient-domain-errors'

// What a domain's owners should hear about its current state: a deletion that keeps failing, a domain that
// stopped serving links, or a failed check while links still work. Null when nothing is wrong anymore.
export function domainAlert(record: Domain): AttentionAlert | null {
  const address = domainAddress(record)
  const path = `/org/${record.organizationId}/domains/${record.id}`
  const issue = record.lastError ? domainIssues[record.lastError] : undefined
  if (record.providerStatus === 'deleting')
    return {
      organizationId: record.organizationId,
      line: `${address} cannot finish deleting; Hiko keeps retrying. ${issue?.cause ?? 'Cloudflare cleanup keeps failing.'}`,
      path,
    }
  if (!record.enabled) return null
  const cause = issue?.cause ?? 'The last check failed.'
  if (!domainReady(record))
    return { organizationId: record.organizationId, line: `${address} stopped serving links. ${cause}`, path }
  if (record.lastError && !transientDomainErrors.has(record.lastError))
    return {
      organizationId: record.organizationId,
      line: `${address} failed its check; links still work for now. ${cause}`,
      path,
    }
  return null
}
