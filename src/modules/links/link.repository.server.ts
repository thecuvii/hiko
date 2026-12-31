import { Context, Effect } from 'effect'
import type { AppError } from '@/server/app-error'
import type { AuditActor } from '@/modules/audit/audit-actor'
import type { AuditDetails } from '@/modules/audit/audit-details'
import type { LinkFilter, LinkRecord } from './link.schema'

// Undefined preserves the stored verifier during ordinary edits and bulk actions.
export type LinkWrite = Omit<LinkRecord, 'version'> & { passwordHash?: string | null }
// Only the visitor resolver may read the password verifier; never a management response.
export type LinkResolution = Pick<
  LinkRecord,
  | 'id'
  | 'organizationId'
  | 'domainId'
  | 'hostname'
  | 'basePath'
  | 'slug'
  | 'destination'
  | 'workflow'
  | 'ios'
  | 'android'
  | 'geo'
  | 'preview'
  | 'passwordProtected'
  | 'archivedAt'
  | 'expiresAt'
> & { passwordHash: string | null }
// What a short address leads to: a link, directly or through one of its earlier addresses, and where visitors go
// when it leads nowhere or the link is gone. Unknown hosts and domains that do not serve have neither.
// `domainId` is the domain that was asked, which differs from the link's own after it moved there from an
// earlier address; null for misses.
export type LinkLookup =
  | { link: LinkResolution; fallbackUrl: string | null; domainId: string }
  | { link: null; fallbackUrl: string | null; domainId: null }
// An earlier address of a link that still redirects to it.
export type LinkAlias = {
  domainId: string
  hostname: string
  basePath: string
  slug: string
  createdAt: number
}
export type LinkAudit = { actor: AuditActor; action: string; details?: AuditDetails }
// A create without a version, or an update guarded by the version it was based on.
export type LinkChange = { record: LinkWrite; audit: LinkAudit; version?: number }
export type LinkWriteOutcome = { ok: true; item: LinkRecord } | { ok: false; error: AppError }
// Every destination a link can send visitors to, with its short address for alerts.
export type DestinationTarget = Pick<
  LinkRecord,
  | 'id'
  | 'organizationId'
  | 'hostname'
  | 'basePath'
  | 'slug'
  | 'destination'
  | 'ios'
  | 'android'
  | 'geo'
  | 'destinationStatus'
  | 'destinationFailure'
> & { destinationAlert: AlertState | null }
// An alert for a confirmed failure: waiting for delivery, or delivered.
export type AlertState = 'pending' | 'sent'
export type LinkFacets = {
  tags: Array<{ tag: string; count: number }>
  creators: AuditActor[]
}
export class LinkRepository extends Context.Service<
  LinkRepository,
  {
    list: (
      organizationId: string,
      filter: LinkFilter,
    ) => Effect.Effect<{ items: LinkRecord[]; total: number; page: number; pageSize: number }, AppError>
    // Every link the filter matches, newest first.
    matchingIds: (organizationId: string, filter: LinkFilter) => Effect.Effect<string[], AppError>
    exportPage: (
      organizationId: string,
      filter: LinkFilter,
      cursor?: string,
    ) => Effect.Effect<{ items: LinkRecord[]; nextCursor: string | null }, AppError>
    facets: (organizationId: string) => Effect.Effect<LinkFacets, AppError>
    get: (organizationId: string, id: string) => Effect.Effect<LinkRecord | null, AppError>
    getMany: (organizationId: string, ids: readonly string[]) => Effect.Effect<LinkRecord[], AppError>
    // Live links that stop redirecting before a moment, soonest first; at most 50 with the full count.
    expiring: (
      organizationId: string,
      until: number,
    ) => Effect.Effect<{ items: LinkRecord[]; total: number }, AppError>
    // Live links where a destination failed its last check; at most 50 with the full count.
    broken: (organizationId: string) => Effect.Effect<{ items: LinkRecord[]; total: number }, AppError>
    // Live, unexpired, non-example links whose destinations were checked longest ago and not in the last six
    // hours, across organizations, with what their last check found.
    staleDestinations: (limit: number) => Effect.Effect<DestinationTarget[], AppError>
    saveDestinationChecks: (
      checks: ReadonlyArray<
        Pick<DestinationTarget, 'id' | 'destination' | 'ios' | 'android' | 'geo'> & {
          // The worst finding across the link's destinations and its route branch; null when none could be
          // checked safely.
          status: LinkRecord['destinationStatus']
          failure: string | null
          alert: AlertState | null
        }
      >,
      checkedAt: number,
    ) => Effect.Effect<void, AppError>
    // Links whose confirmed failure has not been reported yet, across organizations.
    pendingDestinationAlerts: (limit: number) => Effect.Effect<DestinationTarget[], AppError>
    // Moves pending alerts to sent after delivery, or clears them when the failure is gone.
    settleDestinationAlerts: (ids: readonly string[], alert: 'sent' | null) => Effect.Effect<void, AppError>
    // Links already using these short codes on a domain.
    slugOwners: (
      domainId: string,
      slugs: readonly string[],
    ) => Effect.Effect<Array<{ slug: string; id: string }>, AppError>
    // Which of these destinations links in the organization already send clicks to.
    destinationsInUse: (
      organizationId: string,
      destinations: readonly string[],
    ) => Effect.Effect<string[], AppError>
    // Managed preview image URLs that cannot be attached to new links in this organization (not active or owned
    // by another organization). External URLs are ignored.
    unavailableImages: (
      organizationId: string,
      images: readonly string[],
    ) => Effect.Effect<string[], AppError>
    // Short-address identity and its destination, without editor fields or tag hydration.
    identities: (
      organizationId: string,
      ids: readonly string[],
    ) => Effect.Effect<
      Array<Pick<LinkRecord, 'id' | 'hostname' | 'basePath' | 'slug' | 'destination'>>,
      AppError
    >
    // Every link's domain and slug, to total clicks per domain.
    domainLinks: (
      organizationId: string,
    ) => Effect.Effect<Array<{ id: string; domainId: string; slug: string }>, AppError>
    resolve: (hostname: string, slug: string, basePath: string) => Effect.Effect<LinkLookup, AppError>
    // The fallback of the serving domain on this host whose base path holds the path, the longest first; for
    // paths that are not short links.
    fallbackFor: (hostname: string, pathname: string) => Effect.Effect<string | null, AppError>
    aliases: (organizationId: string, linkId: string) => Effect.Effect<LinkAlias[], AppError>
    // Stops an earlier address from redirecting; false when it no longer belongs to the link.
    removeAlias: (
      organizationId: string,
      linkId: string,
      address: { domainId: string; slug: string },
      actor: AuditActor,
    ) => Effect.Effect<boolean, AppError>
    write: (change: LinkChange) => Effect.Effect<LinkRecord, AppError>
    // Writes every change in one batch; each one succeeds or fails on its own.
    writeMany: (changes: readonly LinkChange[]) => Effect.Effect<LinkWriteOutcome[], AppError>
    // Deletes the links that exist and returns their ids.
    removeMany: (
      organizationId: string,
      ids: readonly string[],
      actor: AuditActor,
    ) => Effect.Effect<string[], AppError>
  }
>()('hiko/LinkRepository') {}
