import { Context, Effect, Layer } from 'effect'
import { and, asc, desc, eq, gte, inArray, like, lt, max, or } from 'drizzle-orm'
import type { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import type { AuditActor } from './audit-actor'
import type { AuditFilter } from './audit-filter'
import { audit } from './audit.table'
import { systemActor } from './system-actor'

export type AuditEntry = Omit<typeof audit.$inferSelect, 'organizationId'>
const pageSize = 50
export class AuditRepository extends Context.Service<
  AuditRepository,
  {
    list: (
      org: string,
      filter: AuditFilter,
      cursor?: string,
    ) => Effect.Effect<{ items: AuditEntry[]; nextCursor: string | null }, AppError>
    actors: (org: string) => Effect.Effect<AuditActor[], AppError>
    // Link changes that can move traffic, oldest first, for chart markers.
    linkChanges: (
      org: string,
      window: { from: number; to: number },
      target?: string,
    ) => Effect.Effect<AuditEntry[], AppError>
  }
>()('hiko/AuditRepository') {}
export const auditRepositoryD1 = (db: Database) =>
  Layer.succeed(AuditRepository, {
    list: (org, filter, cursor) =>
      attempt(async () => {
        // Cursors are "createdAt:id" of the last entry on the previous page.
        const [time, id] = cursor?.split(':') ?? []
        const rows = await db
          .select()
          .from(audit)
          .where(
            and(
              eq(audit.organizationId, org),
              filter.category ? like(audit.action, `${filter.category}.%`) : undefined,
              // The system actor has no id, so it is chosen by its type.
              filter.actor === systemActor.type
                ? eq(audit.actorType, systemActor.type)
                : filter.actor
                  ? eq(audit.actorId, filter.actor)
                  : undefined,
              filter.target ? eq(audit.targetId, filter.target) : undefined,
              time && id
                ? or(
                    lt(audit.createdAt, Number(time)),
                    and(eq(audit.createdAt, Number(time)), lt(audit.id, id)),
                  )
                : undefined,
            ),
          )
          .orderBy(desc(audit.createdAt), desc(audit.id))
          .limit(pageSize + 1)
        const items = rows.slice(0, pageSize).map(({ organizationId: _org, ...entry }) => entry)
        const last = items.at(-1)
        return { items, nextCursor: rows.length > pageSize && last ? `${last.createdAt}:${last.id}` : null }
      }),
    actors: (org) =>
      attempt(async () =>
        (
          await db
            // SQLite takes the bare name from the row with the latest entry, so renamed people appear once.
            .select({
              type: audit.actorType,
              id: audit.actorId,
              name: audit.actorName,
              latest: max(audit.createdAt),
            })
            .from(audit)
            .where(eq(audit.organizationId, org))
            .groupBy(audit.actorType, audit.actorId)
            .orderBy(asc(audit.actorName))
            .limit(200)
        ).map(({ latest: _latest, ...actor }) => actor),
      ),
    linkChanges: (org, window, target) =>
      attempt(async () =>
        (
          await db
            .select()
            .from(audit)
            .where(
              and(
                eq(audit.organizationId, org),
                inArray(audit.action, linkChangeActions),
                gte(audit.createdAt, window.from),
                lt(audit.createdAt, window.to),
                target ? eq(audit.targetId, target) : undefined,
              ),
            )
            .orderBy(asc(audit.createdAt), asc(audit.id))
            .limit(maxLinkChanges)
        ).map(({ organizationId: _org, ...entry }) => entry),
      ),
  })

const linkChangeActions = ['link.created', 'link.updated', 'link.archived', 'link.restored']
// Markers stay legible; a chart never needs more letters than this.
const maxLinkChanges = 26
