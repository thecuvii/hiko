import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { organization } from '@/modules/organizations/organization.table'
import type { AuditActor } from './audit-actor'
import type { AuditDetails } from './audit-details'

export const audit = sqliteTable(
  'audit',
  {
    id: text().primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    actorType: text('actor_type').$type<AuditActor['type']>().notNull(),
    actorId: text('actor_id').notNull().default(''),
    actorName: text('actor_name').notNull().default(''),
    action: text().notNull(),
    targetId: text('target_id').notNull(),
    targetLabel: text('target_label').notNull().default(''),
    details: text({ mode: 'json' }).$type<AuditDetails>().notNull().default({}),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [
    index('audit_org_created_idx').on(t.organizationId, t.createdAt),
    index('audit_org_target_idx').on(t.organizationId, t.targetId, t.createdAt),
    index('audit_org_actor_idx').on(t.organizationId, t.actorId, t.createdAt),
  ],
)
