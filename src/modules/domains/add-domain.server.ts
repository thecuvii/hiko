import { Effect, Schema } from 'effect'
import { parse } from 'tldts'
import { AppError } from '@/server/app-error'
import { assert } from '@/server/assert'
import { randomToken } from '@/server/random-token'
import { authorize } from '@/modules/auth/authorize.server'
import { DomainRepository } from './domain.repository.server'
import type { Domain } from './domain.repository.server'
import { DomainProvider } from './domain-provider.server'
import { normalizeBasePath } from './normalize-base-path'
import { validBasePath } from './valid-base-path'
import { normalizeHostname } from './normalize-hostname'
import { DomainInput } from './domain-input.schema'

export const addDomain = (input: unknown, managementHostname: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('domains:write')
    const data = yield* Schema.decodeUnknownEffect(DomainInput)(input).pipe(
      Effect.mapError(
        () =>
          new AppError({
            code: 'INVALID_DOMAIN',
            message: 'Enter a valid hostname and provider.',
            status: 400,
          }),
      ),
    )
    const provider = yield* DomainProvider
    yield* assert(
      provider.available.includes(data.provider),
      'PROVIDER_UNAVAILABLE',
      'This connection method is not configured on this instance.',
      503,
    )
    const hostname = normalizeHostname(data.hostname)
    const basePath = normalizeBasePath(data.basePath ?? '')
    yield* assert(
      validBasePath(basePath) && (data.provider === 'cloudflare-route' ? basePath !== '' : basePath === ''),
      'INVALID_BASE_PATH',
      'Path routes require a prefix such as /go, using letters, numbers, hyphens or underscores. Other connection types use an empty prefix.',
    )
    const parsed = parse(hostname)
    yield* assert(
      parsed.isIcann &&
        parsed.domain &&
        !parsed.isIp &&
        /^[a-z0-9.-]+$/.test(hostname) &&
        !hostname.includes('..') &&
        hostname !== managementHostname,
      'INVALID_DOMAIN',
      'Enter a public hostname distinct from the management domain.',
    )
    if (data.provider === 'cloudflare-saas')
      yield* assert(
        parsed.subdomain,
        'SUBDOMAIN_REQUIRED',
        'Use a subdomain such as go.example.com. External apex domains are not supported in V1.',
      )
    if (data.provider !== 'cloudflare-saas')
      yield* assert(
        actor.instanceAdmin,
        'INSTANCE_ADMIN_REQUIRED',
        'Only an instance administrator can assign a domain from this Cloudflare account.',
        403,
      )
    const zoneId = data.provider === 'cloudflare-saas' ? null : yield* provider.findZone(hostname)
    const record: Domain = {
      id: crypto.randomUUID(),
      organizationId: actor.organizationId,
      hostname,
      basePath,
      provider: data.provider,
      fallbackUrl: null,
      alert: null,
      zoneId,
      providerId: null,
      ownershipToken: randomToken(24),
      ownershipVerified: data.provider !== 'cloudflare-saas',
      dnsStatus: 'pending',
      tlsStatus: 'pending',
      providerStatus: 'pending',
      validationRecords: [],
      enabled: true,
      isDefault: false,
      lastError: null,
      nextCheckAt: Date.now(),
      lastCheckedAt: null,
      createdAt: Date.now(),
    }
    return yield* (yield* DomainRepository).create(record, actor)
  })
