import { Context, Effect } from 'effect'
import type { AppError } from '@/server/app-error'
import type { Domain } from './domain.repository.server'

export type DomainInspection = Pick<
  Domain,
  | 'ownershipVerified'
  | 'providerId'
  | 'dnsStatus'
  | 'tlsStatus'
  | 'providerStatus'
  | 'validationRecords'
  | 'lastError'
>
export class DomainProvider extends Context.Service<
  DomainProvider,
  {
    available: ReadonlyArray<Domain['provider']>
    // The account zone that covers a hostname, for connections made inside this Cloudflare account.
    findZone: (hostname: string) => Effect.Effect<string, AppError>
    inspect: (domain: Domain) => Effect.Effect<DomainInspection, AppError>
    remove: (domain: Domain) => Effect.Effect<void, AppError>
  }
>()('hiko/DomainProvider') {}
