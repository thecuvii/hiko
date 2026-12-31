import { sql, type SQL } from 'drizzle-orm'
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core'
import type { AuditActor } from './audit-actor'
import type { AuditDetails } from './audit-details'

type Source = SQLiteColumn | SQL.Aliased
// Audit columns for an INSERT … SELECT, so an entry is written only when its target row matches.
// Without an id, every selected row gets its own.
export const auditSelection = (
  actor: AuditActor,
  action: string,
  target: { organizationId: Source; id: Source; label: Source },
  details: AuditDetails = {},
  id?: string,
) => ({
  id: (id === undefined ? sql<string>`lower(hex(randomblob(16)))` : sql<string>`${id}`).as('id'),
  organizationId: target.organizationId,
  actorType: sql<string>`${actor.type}`.as('actor_type'),
  actorId: sql<string>`${actor.id}`.as('actor_id'),
  actorName: sql<string>`${actor.name}`.as('actor_name'),
  action: sql<string>`${action}`.as('action'),
  targetId: target.id,
  targetLabel: target.label,
  details: sql<string>`${JSON.stringify(details)}`.as('details'),
  createdAt: sql<number>`${Date.now()}`.as('created_at'),
})
