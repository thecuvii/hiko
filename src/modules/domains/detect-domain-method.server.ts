import { Effect } from 'effect'
import { parse } from 'tldts'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { authorize } from '@/modules/auth/authorize.server'
import { DomainProvider } from './domain-provider.server'
import type { DomainMethod } from './domain-view'
import { splitDomainAddress } from './split-domain-address'

// Suggests how to connect an address: a zone in this Cloudflare account takes a custom domain, or a path prefix
// when the address has a path; a subdomain outside it connects through its own DNS when custom hostnames are
// configured. Anything else gets no suggestion.
// The suggestion never blocks connecting: without an answer from Cloudflare the person chooses.
export const detectDomainMethod = (address: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('domains:write')
    const provider = yield* DomainProvider
    const { hostname, basePath } = splitDomainAddress(address)
    const parsed = parse(hostname)
    const domain = parsed.isIcann && !parsed.isIp ? parsed.domain : null
    // External DNS connects exact subdomains only: never an apex or a path.
    const cname: DomainMethod | null =
      provider.available.includes('cloudflare-saas') && parsed.subdomain && !basePath ? 'cname' : null
    if (!domain) return { method: null, zone: 'invalid' as const, domain }
    // Zones belong to the instance's account; only instance administrators may look them up or use them.
    if (!actor.instanceAdmin) return { method: cname, zone: 'unchecked' as const, domain }
    const zone = yield* provider.findZone(hostname).pipe(
      Effect.as('found' as const),
      Effect.catch((error) =>
        error.code === 'ZONE_NOT_FOUND'
          ? Effect.succeed('missing' as const)
          : // Missing credentials are a setup state, not a failure worth reporting.
            Effect.as(
              error.code === 'DOMAIN_PROVIDER_NOT_CONFIGURED'
                ? Effect.void
                : diagnoseFailure('domain.detect', error),
              'unavailable' as const,
            ),
      ),
    )
    const method: DomainMethod | null =
      zone === 'found' ? (basePath ? 'route' : 'zone') : zone === 'missing' ? cname : null
    return { method, zone, domain }
  })
