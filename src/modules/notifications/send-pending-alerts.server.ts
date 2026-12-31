import { Effect, Result } from 'effect'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import { domainAlert } from '@/modules/domains/domain-alert'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { destinationSentence } from '@/modules/links/destination-sentence'
import { shortLabel } from '@/modules/links/short-label'
import type { AttentionAlert } from './attention-alert'
import { sendAttentionAlerts } from './send-attention-alerts.server'

type Pending = AttentionAlert & { kind: 'link' | 'domain'; id: string }

// Delivers every queued alert and marks it sent only once its organization was told, so a failed delivery is
// retried by the next run. Alerts whose problem is already gone are dropped unsent.
export const sendPendingAlerts = (env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const links = yield* LinkRepository
    const domains = yield* DomainRepository
    const [linkTargets, domainRecords] = yield* Effect.all([
      links.pendingDestinationAlerts(200),
      domains.pendingAlerts(100),
    ])
    const pending: Pending[] = []
    const gone: Record<Pending['kind'], string[]> = { link: [], domain: [] }
    for (const target of linkTargets) {
      const status = target.destinationStatus
      if (!status || status === 'ok') gone.link.push(target.id)
      else
        pending.push({
          kind: 'link',
          id: target.id,
          organizationId: target.organizationId,
          line: `${shortLabel(target)}: ${destinationSentence(target, status)}`,
          path: `/org/${target.organizationId}/links/${target.id}`,
        })
    }
    for (const record of domainRecords) {
      const alert = domainAlert(record)
      if (alert) pending.push({ ...alert, kind: 'domain', id: record.id })
      else gone.domain.push(record.id)
    }
    const results = yield* sendAttentionAlerts(env, pending)
    const told = new Set(
      results.flatMap(({ organizationId, result }) => (Result.isSuccess(result) ? [organizationId] : [])),
    )
    const sent = (kind: Pending['kind']) =>
      pending.flatMap((item) => (item.kind === kind && told.has(item.organizationId) ? [item.id] : []))
    yield* Effect.all([
      links.settleDestinationAlerts(sent('link'), 'sent'),
      links.settleDestinationAlerts(gone.link, null),
      domains.setAlert(sent('domain'), 'sent'),
      domains.setAlert(gone.domain, null),
    ])
    return results.map(({ result }) => result)
  })
