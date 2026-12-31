import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { syncEntities } from './sync-entities'

// One counter and generation token for every organization; triggers advance it on each change they record.
export const syncClock = sqliteTable('sync_clock', {
  id: integer().primaryKey(),
  value: integer().notNull(),
  epoch: text().notNull().default(''),
})

// The latest change to each entity, written by triggers on the tables behind it (drizzle/0023_sync_triggers.sql).
// A client that has seen every change up to a sync id reads only the rows above it.
export const syncChange = sqliteTable(
  'sync_change',
  {
    organizationId: text('organization_id').notNull(),
    entity: text({ enum: syncEntities }).notNull(),
    entityId: text('entity_id').notNull(),
    syncId: integer('sync_id').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.organizationId, t.entity, t.entityId] }),
    index('sync_change_org_sync_idx').on(t.organizationId, t.syncId),
    // Finds the organizations a request changed, to tell their open tabs.
    index('sync_change_sync_idx').on(t.syncId),
  ],
)
