import type { Domain } from './domain.repository.server'
import { domainAddress, ownershipRecordPrefix } from './domain-address'
import { domainIssues } from './domain-issues'
import { domainReady } from './domain-ready'

export type DomainState = 'setup' | 'active' | 'attention' | 'paused' | 'deleting' | 'example'
export type DomainMethod = 'cname' | 'zone' | 'route' | 'example'
export type DomainRecord = { type: string; name: string; value: string; done: boolean }
export type DomainIssue = {
  label: string
  cause: string
  fix: string
  fixedBy: 'organization' | 'instance'
  // The setup record that fixes the issue, when one does.
  record: DomainRecord | null
}
export type DomainStep = { title: string; description: string; done: boolean; records: DomainRecord[] }
// Checks on one calendar day (yyyy-MM-dd) in the viewer's time zone.
export type DomainCheckDay = { day: string; ok: number; failed: number; pending: number }
// What other records say about a connection: its links and its check history.
export type DomainActivity = {
  // Links that redirect while the domain serves: neither archived nor expired.
  activeLinkCount: number
  // Each day since the domain was created, at most the last 30, oldest first and today last.
  checks: DomainCheckDay[]
  // When the current run of failed checks began.
  failingSince: number | null
}
export type DomainView = DomainActivity & {
  id: string
  organizationId: string
  hostname: string
  basePath: string
  address: string
  method: DomainMethod
  state: DomainState
  // Links resolve on this domain; a domain needing attention keeps serving.
  serving: boolean
  enabled: boolean
  isDefault: boolean
  // Where visitors go instead of the not-found and unavailable pages.
  fallbackUrl: string | null
  steps: DomainStep[]
  issue: DomainIssue | null
  linkCount: number
  lastCheckedAt: number | null
  nextCheckAt: number
  createdAt: number
}

const methods = {
  'cloudflare-saas': 'cname',
  'cloudflare-worker': 'zone',
  'cloudflare-route': 'route',
  example: 'example',
} as const

// Everything the interface shows about a domain, derived from the stored provider state.
export function domainView(
  record: Domain,
  linkCount: number,
  config: { cnameTarget: string; workerName: string },
): Omit<DomainView, keyof DomainActivity> {
  const address = domainAddress(record)
  const method = methods[record.provider]
  const serving = domainReady(record)
  const bound = record.providerStatus === 'active'
  const reachable = record.dnsStatus === 'active'
  const certified = record.tlsStatus === 'active'
  const steps: DomainStep[] =
    method === 'cname'
      ? [
          {
            title: 'Prove ownership',
            // expireDomainClaims releases unverified claims after 7 days.
            description:
              'Add this TXT record within 7 days of connecting this domain. Unverified connections are removed automatically.',
            done: record.ownershipVerified,
            records: [
              {
                type: 'TXT',
                name: `${ownershipRecordPrefix}${record.hostname}`,
                value: record.ownershipToken,
                done: record.ownershipVerified,
              },
            ],
          },
          {
            title: 'Point traffic to Hiko',
            description: 'Add this CNAME record, then wait for DNS to update.',
            done: reachable,
            records: [{ type: 'CNAME', name: record.hostname, value: config.cnameTarget, done: reachable }],
          },
          {
            title: 'Issue the certificate',
            description: record.validationRecords.length
              ? 'Add these records so the certificate can be issued.'
              : 'Happens automatically once traffic reaches Hiko.',
            done: certified,
            records: record.validationRecords.map((item) => ({ ...item, done: certified })),
          },
        ]
      : method === 'example'
        ? []
        : method === 'zone'
          ? [
              {
                title: 'Bind the hostname',
                description: 'Hiko attaches the hostname to its Worker in this Cloudflare account.',
                done: bound,
                records: [],
              },
              {
                title: 'Reach Hiko over HTTPS',
                description: 'The certificate is issued automatically; this can take a few minutes.',
                done: reachable && certified,
                records: [],
              },
            ]
          : [
              {
                title: 'Install the route',
                description:
                  'Add this Worker route in Cloudflare. The site keeps its own DNS and certificate.',
                done: bound,
                records: [{ type: 'Route', name: `${address}/*`, value: config.workerName, done: bound }],
              },
            ]
  const state: DomainState =
    record.providerStatus === 'deleting'
      ? 'deleting'
      : method === 'example'
        ? 'example'
        : !record.enabled
          ? 'paused'
          : serving
            ? record.lastError
              ? 'attention'
              : 'active'
            : record.providerStatus === 'error'
              ? 'attention'
              : 'setup'
  return {
    id: record.id,
    organizationId: record.organizationId,
    hostname: record.hostname,
    basePath: record.basePath,
    address,
    method,
    state,
    serving,
    enabled: record.enabled,
    isDefault: record.isDefault,
    fallbackUrl: record.fallbackUrl,
    steps,
    issue: record.lastError
      ? state === 'deleting'
        ? deletionIssue(issueFor(record.lastError, method, steps))
        : issueFor(record.lastError, method, steps)
      : null,
    linkCount,
    lastCheckedAt: record.lastCheckedAt,
    nextCheckAt: record.nextCheckAt,
    createdAt: record.createdAt,
  }
}

const issueFor = (code: string, method: DomainMethod, steps: DomainStep[]): DomainIssue => {
  const known = domainIssues[code]
  if (!known)
    return {
      label: 'Check failed',
      cause: `The last check failed (${code}).`,
      fix: 'Hiko retries automatically. If this persists, check the Cloudflare account.',
      fixedBy: 'instance',
      record: null,
    }
  // Custom hostnames point their own DNS at Hiko; other methods live in the instance's account.
  const fixedBy = known.fixedBy === 'dns' ? (method === 'cname' ? 'organization' : 'instance') : known.fixedBy
  // Only custom hostnames have records to add; their first two steps hold the TXT and CNAME records.
  const record =
    method === 'cname' && known.record
      ? (steps[known.record === 'ownership' ? 0 : 1]?.records[0] ?? null)
      : null
  return { label: known.label, cause: known.cause, fix: known.fix, fixedBy, record }
}

const deletionIssue = (issue: DomainIssue): DomainIssue => ({
  ...issue,
  cause: `Deletion did not finish. ${issue.cause}`,
  fix: `${issue.fix.replaceAll('check again', 'retry deletion')} You can retry deletion after fixing the cause.`,
})
