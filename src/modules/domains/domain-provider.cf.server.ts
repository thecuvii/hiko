import { Layer, Schema } from 'effect'
import { parse } from 'tldts'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { DomainProvider } from './domain-provider.server'
import type { DomainInspection } from './domain-provider.server'
import type { Domain } from './domain.repository.server'
import { inspectCloudflareRoute } from './domain-route.cf.server'
import { ownershipRecordPrefix } from './domain-address'
import { retryProvider } from './retry-provider.server'

const ProviderRecord = Schema.Struct({
  id: Schema.String,
  hostname: Schema.optional(Schema.String),
  service: Schema.optional(Schema.String),
  environment: Schema.optional(Schema.String),
  status: Schema.optional(Schema.String),
  ssl: Schema.optional(
    Schema.Struct({
      status: Schema.optional(Schema.String),
      validation_records: Schema.optional(
        Schema.Array(
          Schema.Struct({
            txt_name: Schema.optional(Schema.String),
            txt_value: Schema.optional(Schema.String),
          }),
        ),
      ),
    }),
  ),
  ownership_verification: Schema.optional(
    Schema.Struct({ type: Schema.String, name: Schema.String, value: Schema.String }),
  ),
})
const Zones = Schema.Array(Schema.Struct({ id: Schema.String, name: Schema.String }))
const DNS = Schema.Struct({
  Answer: Schema.optional(Schema.Array(Schema.Struct({ type: Schema.Number, data: Schema.String }))),
})
const unavailable = (cause?: unknown) =>
  new AppError({
    code: 'DOMAIN_PROVIDER_UNAVAILABLE',
    message: 'Cloudflare is temporarily unavailable. Try again shortly.',
    status: 503,
    cause,
  })
export const domainProviderCloudflare = (env: Cloudflare.Env) => {
  const api = async (path: string, init?: RequestInit, allowMissing = false): Promise<unknown> => {
    if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID)
      throw new AppError({
        code: 'DOMAIN_PROVIDER_NOT_CONFIGURED',
        message: 'Configure the Cloudflare account and domain API token.',
        status: 503,
      })
    const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
      ...init,
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
    }).catch((cause: unknown) => {
      throw unavailable(cause)
    })
    if (response.status === 429 || response.status >= 500) {
      await response.body?.cancel()
      throw unavailable()
    }
    if ((init?.method === 'DELETE' || allowMissing) && response.status === 404) {
      await response.body?.cancel()
      return null
    }
    const body: unknown = await response.json()
    const envelope = Schema.decodeUnknownSync(
      Schema.Struct({ success: Schema.Boolean, result: Schema.Unknown }),
    )(body)
    if (!response.ok || !envelope.success)
      throw new AppError({
        code: 'DOMAIN_PROVIDER_FAILED',
        message: `Cloudflare domain operation failed (${response.status}). Check the zone and token permissions.`,
        status: 502,
      })
    return envelope.result
  }
  const lookup = async (name: string, type: 'TXT' | 'CNAME') => {
    const response = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
      { headers: { Accept: 'application/dns-json' }, signal: AbortSignal.timeout(5000) },
    )
    if (!response.ok) throw new Error('DNS lookup failed')
    return Schema.decodeUnknownSync(DNS)(await response.json()).Answer ?? []
  }
  const proveOwnership = async (record: Domain) => {
    if (record.ownershipVerified) return true
    return (await lookup(`${ownershipRecordPrefix}${record.hostname}`, 'TXT')).some(
      (answer) =>
        answer.type === 16 && answer.data.replaceAll('"', '').replaceAll(' ', '') === record.ownershipToken,
    )
  }
  // Shows the CNAME step as done before the certificate exists; HTTPS routing still gates activation.
  const pointsHere = (record: Domain) =>
    lookup(record.hostname, 'CNAME')
      .then((answers) =>
        answers.some(
          (answer) =>
            answer.type === 5 &&
            answer.data.toLowerCase().replace(/\.$/, '') === env.CF_CNAME_TARGET.toLowerCase(),
        ),
      )
      // An unanswered lookup leaves the step pending until the next check.
      .catch(() => false)
  const assertWorkerBinding = (result: typeof ProviderRecord.Type) => {
    if (result.service !== env.CF_WORKER_NAME || result.environment !== 'production')
      throw new AppError({
        code: 'DOMAIN_BOUND_ELSEWHERE',
        message: 'This hostname is bound to another Worker. Remove that binding before connecting it here.',
        status: 409,
      })
    return result
  }
  const saasConfigured = Boolean(env.CF_SAAS_ZONE_ID && env.CF_CNAME_TARGET)
  const resourceBase = (record: Domain) => {
    if (record.provider === 'cloudflare-worker') return `/accounts/${env.CF_ACCOUNT_ID}/workers/domains`
    if (!saasConfigured)
      throw new AppError({
        code: 'SAAS_NOT_CONFIGURED',
        message: 'Configure the Cloudflare for SaaS zone and CNAME target.',
        status: 503,
      })
    return `/zones/${env.CF_SAAS_ZONE_ID}/custom_hostnames`
  }
  const findExisting = async (record: Domain) => {
    const matches = Schema.decodeUnknownSync(Schema.Array(ProviderRecord))(
      await api(`${resourceBase(record)}?hostname=${encodeURIComponent(record.hostname)}`),
    )
    return matches.find((item) => item.hostname === record.hostname)
  }
  // A resource removed outside Hiko falls back to hostname lookup, then provisioning.
  const findCurrent = async (record: Domain) => {
    const current = record.providerId
      ? await api(`${resourceBase(record)}/${record.providerId}`, undefined, true)
      : null
    return current ? Schema.decodeUnknownSync(ProviderRecord)(current) : await findExisting(record)
  }
  const matchesChallenge = async (probe: Response, token: string) => {
    if (!probe.ok || !probe.body) {
      await probe.body?.cancel()
      return false
    }
    const reader = probe.body.getReader()
    let body = ''
    const decoder = new TextDecoder()
    let size = 0
    try {
      while (true) {
        const chunk = await reader.read()
        if (chunk.done) break
        size += chunk.value.byteLength
        if (size > 256) return false
        body += decoder.decode(chunk.value, { stream: true })
      }
      return (body + decoder.decode()).trim() === token
    } finally {
      await reader.cancel()
    }
  }
  return Layer.succeed(DomainProvider, {
    available: saasConfigured
      ? ['cloudflare-saas', 'cloudflare-worker', 'cloudflare-route']
      : ['cloudflare-worker', 'cloudflare-route'],
    findZone: (hostname) =>
      attempt(async () => {
        // The most specific zone wins, from the full hostname up to its registrable domain.
        const labels = hostname.split('.')
        const floor = labels.length - (parse(hostname).domain ?? hostname).split('.').length
        const names = Array.from({ length: floor + 1 }, (_, index) => labels.slice(index).join('.'))
        const found = await Promise.all(
          names.map(async (name) =>
            Schema.decodeUnknownSync(Zones)(
              await api(`/zones?name=${encodeURIComponent(name)}&account.id=${env.CF_ACCOUNT_ID}`),
            ).find((zone) => zone.name === name),
          ),
        )
        const zone = found.find(Boolean)
        if (zone) return zone.id
        throw new AppError({
          code: 'ZONE_NOT_FOUND',
          message: `No zone in this Cloudflare account covers ${hostname}. Add the domain to Cloudflare, then connect it again.`,
          status: 422,
        })
      }).pipe(retryProvider),
    inspect: (record) =>
      (record.provider === 'cloudflare-route'
        ? inspectCloudflareRoute(record, env.CF_WORKER_NAME, api)
        : attempt(async () => {
            const ownershipVerified = await proveOwnership(record)
            const state: DomainInspection = {
              ownershipVerified,
              providerId: record.providerId,
              dnsStatus: 'pending',
              tlsStatus: 'pending',
              providerStatus: 'pending',
              validationRecords: record.validationRecords,
              lastError: null,
            }
            if (!ownershipVerified) return state
            // Recover an API success whose response/database update was interrupted.
            const existing = await findCurrent(record)
            const result =
              record.provider === 'cloudflare-worker'
                ? assertWorkerBinding(
                    existing ??
                      Schema.decodeUnknownSync(ProviderRecord)(
                        await api(resourceBase(record), {
                          method: 'PUT',
                          body: JSON.stringify({
                            hostname: record.hostname,
                            service: env.CF_WORKER_NAME,
                            environment: 'production',
                            zone_id: record.zoneId,
                          }),
                        }),
                      ),
                  )
                : (existing ??
                  Schema.decodeUnknownSync(ProviderRecord)(
                    await api(resourceBase(record), {
                      method: 'POST',
                      body: JSON.stringify({ hostname: record.hostname, ssl: { method: 'txt', type: 'dv' } }),
                    }),
                  ))
            state.providerId = result.id
            // SaaS hostnames stay pending until Cloudflare reports active; Worker omits status.
            state.providerStatus =
              result.status ?? (record.provider === 'cloudflare-saas' ? 'pending' : 'active')
            // An issued certificate counts once HTTPS reaches Hiko, below.
            state.tlsStatus =
              result.ssl?.status && result.ssl.status !== 'active' ? result.ssl.status : 'pending'
            if (
              record.provider === 'cloudflare-saas' &&
              !(record.dnsStatus === 'active' && record.tlsStatus === 'active') &&
              (await pointsHere(record))
            )
              state.dnsStatus = 'active'
            state.validationRecords = [
              ...(result.ownership_verification ? [result.ownership_verification] : []),
              ...(result.ssl?.validation_records ?? []).flatMap((item) =>
                item.txt_name && item.txt_value
                  ? [{ type: 'TXT', name: item.txt_name, value: item.txt_value }]
                  : [],
              ),
            ]
            if (state.providerStatus === 'active') {
              // Keep prior serving even if remote ssl is momentarily pending.
              const serving = record.dnsStatus === 'active' && record.tlsStatus === 'active'
              // First SaaS activation waits for remote ssl active before probing HTTPS.
              const certified =
                serving || record.provider !== 'cloudflare-saas' || result.ssl?.status === 'active'
              const routed = certified
                ? await fetch(`https://${record.hostname}/.well-known/hiko-domain`, {
                    redirect: 'manual',
                    signal: AbortSignal.timeout(5000),
                  })
                    .then((probe) => matchesChallenge(probe, record.ownershipToken))
                    .catch(() => false)
                : false
              if (routed || serving) {
                state.dnsStatus = 'active'
                state.tlsStatus = 'active'
              }
              if (!routed && serving) state.lastError = 'HTTPS_UNREACHABLE'
            }
            return state
          })
      ).pipe(retryProvider),
    remove: (record) =>
      attempt(async () => {
        // The operator owns manual routes; removing a connection never changes the existing site.
        if (record.provider === 'cloudflare-route') return
        // Custom hostnames only exist in a configured SaaS zone.
        if (record.provider === 'cloudflare-saas' && !record.providerId && !saasConfigured) return
        // Recover a provisioned resource whose ID was not persisted before interruption.
        const existing = record.providerId ? undefined : await findExisting(record)
        const providerId = record.providerId ?? existing?.id
        if (!providerId) return
        if (record.provider === 'cloudflare-worker') {
          const remote = existing ?? (await api(`${resourceBase(record)}/${providerId}`, undefined, true))
          if (!remote) return
          assertWorkerBinding(Schema.decodeUnknownSync(ProviderRecord)(remote))
        } else if (!record.providerId && !(await proveOwnership(record))) {
          throw new AppError({
            code: 'DOMAIN_OWNERSHIP_REQUIRED',
            message: 'Restore the ownership TXT before cleaning up this existing hostname.',
            status: 409,
          })
        }
        await api(`${resourceBase(record)}/${providerId}`, { method: 'DELETE' })
      }).pipe(retryProvider),
  })
}
