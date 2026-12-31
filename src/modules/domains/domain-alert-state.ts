import type { Domain } from './domain.repository.server'
import { domainReady } from './domain-ready'
import { transientDomainErrors } from './transient-domain-errors'

const failed = (record: Domain) => Boolean(record.lastError && !transientDomainErrors.has(record.lastError))

// The alert a check leaves on a domain. A serving domain that stops serving or fails a check queues one alert
// for the whole failure; it ends once the domain serves with a passing check or is paused. Cloudflare outages
// neither start nor end one.
export function domainAlertState(before: Domain, after: Domain): Domain['alert'] {
  if (!after.enabled || (domainReady(after) && !failed(after))) return null
  if (after.alert === null && domainReady(before) && (!domainReady(after) || failed(after))) return 'pending'
  return after.alert
}
