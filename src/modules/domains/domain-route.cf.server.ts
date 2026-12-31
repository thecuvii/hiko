import { Effect, Schema } from 'effect'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import type { Domain } from './domain.repository.server'
import type { DomainInspection } from './domain-provider.server'
import { domainAddress } from './domain-address'

const Routes = Schema.Array(
  Schema.Struct({
    id: Schema.String,
    pattern: Schema.String,
    script: Schema.optional(Schema.NullOr(Schema.String)),
  }),
)

// Routes are installed once by the instance operator. Hiko only inspects them.
export const inspectCloudflareRoute = (
  record: Domain,
  workerName: string,
  api: (path: string) => Promise<unknown>,
) =>
  Effect.gen(function* () {
    if (!record.zoneId || !record.basePath || !record.ownershipVerified)
      return yield* fail('INVALID_ROUTE', 'Assign a zone and path as an instance administrator.', 400)
    const zoneId = record.zoneId
    const routes = yield* attempt(async () =>
      Schema.decodeUnknownSync(Routes)(await api(`/zones/${zoneId}/workers/routes`)),
    )
    const prefix = `${domainAddress(record)}/`
    const pattern = `${prefix}*`
    const existing = routes.find(
      (route) => route.pattern === pattern || route.pattern === `https://${pattern}`,
    )
    const conflict = routes.some((route) => {
      if (route.id === existing?.id) return false
      const normalized = route.pattern.replace(/^https?:\/\//, '')
      return normalized.startsWith(prefix) && route.script !== workerName
    })
    if ((existing && existing.script !== workerName) || conflict)
      return yield* fail(
        'ROUTE_CONFLICT',
        'Another route overrides this path. Resolve the Cloudflare route conflict before checking again.',
        409,
      )
    const inspection: DomainInspection = {
      ownershipVerified: true,
      providerId: existing?.id ?? null,
      providerStatus: existing ? 'active' : 'pending',
      // This mode inherits the existing site's DNS/TLS. Same-zone fetch cannot verify a Worker Route.
      dnsStatus: 'inherited',
      tlsStatus: 'inherited',
      validationRecords: [],
      lastError: null,
    }
    return inspection
  })
