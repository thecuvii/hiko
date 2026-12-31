import { Context, Layer, type Effect } from 'effect'
import { and, asc, eq, gt, max, sql } from 'drizzle-orm'
import type { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { organization } from '@/modules/organizations/organization.table'
import type { SyncEntity } from './sync-entities'
import { syncChange, syncClock } from './sync.table'

export type SyncChange = { entity: SyncEntity; entityId: string; syncId: number }
export type SyncClockState = { syncId: number; epoch: string }
// A read stays within one Worker request's limits; the client asks again while more remain.
const pageSize = 500

export class SyncRepository extends Context.Service<
  SyncRepository,
  {
    // Changes after a sync id, oldest first. A page never splits the changes one write recorded together.
    changes: (org: string, since: number) => Effect.Effect<{ changes: SyncChange[]; more: boolean }, AppError>
    // The newest sync id and generation token of the change ledger.
    clock: () => Effect.Effect<SyncClockState, AppError>
    // Rotates the ledger generation token after an in-place clock regression so cached clients resync from zero.
    rotateEpoch: () => Effect.Effect<SyncClockState, AppError>
    // Each organization changed after a sync id, with its newest one.
    changedSince: (
      since: number,
    ) => Effect.Effect<Array<{ organizationId: string; syncId: number }>, AppError>
    // Every organization with its newest recorded sync id, for full-instance epoch-rotation broadcasts.
    allOrganizations: () => Effect.Effect<Array<{ organizationId: string; syncId: number }>, AppError>
  }
>()('hiko/SyncRepository') {}

export const syncRepositoryD1 = (db: Database) =>
  Layer.succeed(SyncRepository, {
    changes: (org, since) =>
      attempt(async () => {
        const after = and(eq(syncChange.organizationId, org), gt(syncChange.syncId, since))
        // The page ends at its last row's sync id, so rows sharing that id come along.
        const last = db
          .select({ syncId: syncChange.syncId })
          .from(syncChange)
          .where(after)
          .orderBy(asc(syncChange.syncId))
          .limit(1)
          .offset(pageSize - 1)
        const changes = await db
          .select({ entity: syncChange.entity, entityId: syncChange.entityId, syncId: syncChange.syncId })
          .from(syncChange)
          .where(and(after, sql`${syncChange.syncId} <= coalesce((${last}), ${Number.MAX_SAFE_INTEGER})`))
          .orderBy(asc(syncChange.syncId))
        return { changes, more: changes.length >= pageSize }
      }),
    clock: () =>
      attempt(async () => {
        const row = await db
          .select({ value: syncClock.value, epoch: syncClock.epoch })
          .from(syncClock)
          .where(eq(syncClock.id, 1))
          .get()
        return { syncId: row?.value ?? 0, epoch: row?.epoch ?? '' }
      }),
    rotateEpoch: () =>
      attempt(async () => {
        const nextEpoch = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) =>
          byte.toString(16).padStart(2, '0'),
        ).join('')
        const [row] = await db
          .insert(syncClock)
          .values({
            id: 1,
            value: sql`coalesce((select max(${syncChange.syncId}) from ${syncChange}), 0)`,
            epoch: nextEpoch,
          })
          .onConflictDoUpdate({
            target: syncClock.id,
            set: { epoch: nextEpoch },
          })
          .returning({ value: syncClock.value, epoch: syncClock.epoch })
        return { syncId: row?.value ?? 0, epoch: row?.epoch ?? nextEpoch }
      }),
    changedSince: (since) =>
      attempt(async () =>
        (
          await db
            .select({ organizationId: syncChange.organizationId, syncId: max(syncChange.syncId) })
            .from(syncChange)
            .where(gt(syncChange.syncId, since))
            .groupBy(syncChange.organizationId)
        ).flatMap(({ organizationId, syncId }) => (syncId === null ? [] : [{ organizationId, syncId }])),
      ),
    allOrganizations: () =>
      attempt(async () =>
        db
          .select({
            organizationId: organization.id,
            syncId: sql<number>`coalesce(max(${syncChange.syncId}), 0)`,
          })
          .from(organization)
          .leftJoin(syncChange, eq(syncChange.organizationId, organization.id))
          .groupBy(organization.id),
      ),
  })
