import { Effect } from 'effect'
import type { AppError } from '@/server/app-error'
import { fail } from '@/server/fail'
import { Actor } from '@/modules/auth/actor.server'
import { getLinks } from '@/modules/links/get-links.server'
import { listDomains } from '@/modules/domains/list-domains.server'
import { listUtmTemplates } from '@/modules/utm-templates/list-utm-templates.server'
import { listKeys } from '@/modules/api-keys/list-keys.server'
import { getRoster } from '@/modules/organizations/get-roster.server'
import { SyncRepository } from './sync.repository.server'
import type { SyncEntity } from './sync-entities'

// Null when the actor may not read the entity, so its clients show it as unavailable instead of failing sync.
const unlessForbidden = <A, R>(read: Effect.Effect<A, AppError, R>) =>
  read.pipe(
    Effect.catchIf(
      (error) => error.code === 'FORBIDDEN',
      () => Effect.succeed(null),
    ),
  )

// The current state of everything that changed after `since`. A first read (since 0) carries every link and
// every set, since those are only marked when they change. Set entities are read whole; check history reads
// as calendar days in the viewer's time zone. Sets also hold what time alone changes, such as expired
// invitations and today's checks, which no change marks, so `full` reads every set whatever changed. The
// reader's role and ledger epoch come along, so clients detect role changes and ledger restores.
export const readSyncChanges = (
  since: number,
  full: boolean,
  timeZone: string,
  config: { cnameTarget: string; workerName: string },
) =>
  Effect.gen(function* () {
    const actor = yield* Actor
    if (actor.type === 'api_key')
      return yield* fail('UNAUTHORIZED', 'Sign in to sync organization data.', 401)
    const repo = yield* SyncRepository
    const [clock, { changes, more }] = yield* Effect.all([
      repo.clock(),
      repo.changes(actor.organizationId, since),
    ])
    // If the client's cursor is ahead of the ledger clock (for example after a restore), rewind to 0 before
    // applying any rows so concurrent writes above `since` cannot advance the cursor past missed history.
    if (since > clock.syncId) {
      return {
        syncId: 0,
        epoch: clock.epoch,
        more: false,
        role: actor.role,
        links: { items: [], removed: [] },
        domains: undefined,
        utmTemplates: undefined,
        apiKeys: undefined,
        roster: undefined,
        stale: [],
      }
    }
    const changed = new Set<SyncEntity>(changes.map((change) => change.entity))
    const read = <A, R>(entity: SyncEntity, set: Effect.Effect<A, AppError, R>) =>
      since === 0 || full || changed.has(entity) ? unlessForbidden(set) : Effect.succeed(undefined)
    const linkIds = changes.flatMap((change) => (change.entity === 'links' ? [change.entityId] : []))
    const { links, ...sets } = yield* Effect.all(
      {
        links: linkIds.length ? getLinks(linkIds) : Effect.succeed([]),
        domains: read('domains', listDomains(config, timeZone)),
        utmTemplates: read('utmTemplates', listUtmTemplates),
        apiKeys: read('apiKeys', listKeys),
        roster: read('roster', getRoster),
      },
      { concurrency: 'unbounded' },
    )
    const present = new Set(links.map((item) => item.id))
    return {
      syncId: changes.at(-1)?.syncId ?? since,
      epoch: clock.epoch,
      more,
      role: actor.role,
      links: { items: links, removed: linkIds.filter((id) => !present.has(id)) },
      ...sets,
      // Entities clients read through queries, which refresh when told. A cold sweep from cursor 0 carries every
      // historical row in the ledger, so only incremental syncs mark cached queries stale.
      stale:
        since === 0
          ? []
          : (['links', 'domains', 'audit', 'analyticsShares', 'organization', 'roster'] as const).filter(
              (entity) => changed.has(entity),
            ),
    }
  })
