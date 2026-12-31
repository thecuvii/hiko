import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { organization } from '@/modules/organizations/organization.table'

export const apiKey = sqliteTable(
  'api_key',
  {
    id: text().primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    prefix: text().notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    scopes: text({ mode: 'json' }).$type<string[]>().notNull(),
    createdBy: text('created_by').notNull(),
    createdAt: integer('created_at').notNull(),
    expiresAt: integer('expires_at'),
    revokedAt: integer('revoked_at'),
    // Updated at most once a minute by authenticated requests.
    lastUsedAt: integer('last_used_at'),
  },
  (t) => [index('api_key_org_idx').on(t.organizationId)],
)
