import {
  foreignKey,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'
import type { AuditActor } from '@/modules/audit/audit-actor'
import { domain } from '@/modules/domains/domain.table'
import { organization } from '@/modules/organizations/organization.table'
import type { LinkPreview } from './link-preview.schema'
import type { LinkWorkflow } from './link-workflow.schema'

export const link = sqliteTable(
  'link',
  {
    id: text().primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    domainId: text('domain_id').notNull(),
    slug: text().notNull(),
    destination: text().notNull(),
    workflow: text({ mode: 'json' }).$type<LinkWorkflow>(),
    passwordHash: text('password_hash'),
    ios: text(),
    android: text(),
    geo: text({ mode: 'json' }).$type<Record<string, string>>().notNull().default({}),
    preview: text('social_preview', { mode: 'json' }).$type<LinkPreview>(),
    title: text().notNull().default(''),
    note: text().notNull().default(''),
    // Archived links stop resolving until restored.
    archivedAt: integer('archived_at'),
    expiresAt: integer('expires_at'),
    // The worst finding of the last background check across every destination; null until checked or after any
    // destination changes.
    destinationStatus: text('destination_status', { enum: ['ok', 'missing', 'failing', 'unreachable'] }),
    destinationCheckedAt: integer('destination_checked_at'),
    // Which route branch the worst finding came from: default, ios, android or geo:<country>.
    destinationFailure: text('destination_failure'),
    // Owners hear once per confirmed failure: pending until an alert email is delivered, then sent until the
    // destinations recover or change.
    destinationAlert: text('destination_alert', { enum: ['pending', 'sent'] }),
    createdByType: text('created_by_type').$type<AuditActor['type']>().notNull().default('system'),
    createdById: text('created_by_id').notNull().default(''),
    createdByName: text('created_by_name').notNull().default(''),
    writeOperation: text('write_operation'),
    version: integer().notNull().default(1),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (t) => [
    uniqueIndex('link_domain_slug_unique').on(t.domainId, t.slug),
    index('link_org_created_idx').on(t.organizationId, t.createdAt, t.id),
    // Per-domain link counts and the creator filter.
    index('link_org_domain_idx').on(t.organizationId, t.domainId),
    index('link_org_creator_idx').on(t.organizationId, t.createdById),
    uniqueIndex('link_id_org_unique').on(t.id, t.organizationId),
    // Maintenance checks the least recently checked destinations first.
    index('link_destination_checked_idx').on(t.destinationCheckedAt),
    foreignKey({
      columns: [t.domainId, t.organizationId],
      foreignColumns: [domain.id, domain.organizationId],
    }).onDelete('restrict'),
  ],
)
export const linkTag = sqliteTable(
  'link_tag',
  {
    linkId: text('link_id').notNull(),
    organizationId: text('organization_id').notNull(),
    tag: text().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.linkId, t.tag] }),
    index('link_tag_org_tag_idx').on(t.organizationId, t.tag),
    foreignKey({
      columns: [t.linkId, t.organizationId],
      foreignColumns: [link.id, link.organizationId],
    }).onDelete('cascade'),
  ],
)
// A link's earlier addresses keep redirecting to it until another link takes the address or someone removes it.
export const linkAlias = sqliteTable(
  'link_alias',
  {
    domainId: text('domain_id').notNull(),
    slug: text().notNull(),
    linkId: text('link_id').notNull(),
    organizationId: text('organization_id').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.domainId, t.slug] }),
    index('link_alias_link_idx').on(t.linkId),
    foreignKey({
      columns: [t.linkId, t.organizationId],
      foreignColumns: [link.id, link.organizationId],
    }).onDelete('cascade'),
    // Removing a domain removes the addresses on it.
    foreignKey({
      columns: [t.domainId, t.organizationId],
      foreignColumns: [domain.id, domain.organizationId],
    }).onDelete('cascade'),
  ],
)
