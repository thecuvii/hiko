import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { organization } from '@/modules/organizations/organization.table'
import type { AnalyticsFilter } from './analytics.schema'
import type { SharedAnalyticsScope, SharedAnalyticsWindow } from './shared-analytics'

export const analyticsShare = sqliteTable(
  'analytics_share',
  {
    id: text().primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    filter: text({ mode: 'json' }).$type<AnalyticsFilter>().notNull(),
    window: text({ mode: 'json' }).$type<SharedAnalyticsWindow>().notNull(),
    scope: text({ mode: 'json' }).$type<SharedAnalyticsScope>().notNull(),
    createdAt: integer('created_at').notNull(),
    expiresAt: integer('expires_at').notNull(),
    revokedAt: integer('revoked_at'),
  },
  (table) => [index('analytics_share_org_created_idx').on(table.organizationId, table.createdAt)],
)
