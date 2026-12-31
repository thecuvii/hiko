import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { user } from '@/modules/auth/auth.table'

export const organization = sqliteTable('organization', {
  id: text().primaryKey(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  logo: text(),
  metadata: text(),
  // A permanent personal workspace, distinct from a session's current organization.
  defaultForUserId: text('default_for_user_id')
    .unique()
    .references(() => user.id, { onDelete: 'cascade' }),
  initializedAt: integer('initialized_at'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
})
export const member = sqliteTable(
  'member',
  {
    id: text().primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    role: text().notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [
    uniqueIndex('member_org_user_unique').on(t.organizationId, t.userId),
    // Session bootstrap lists every organization for a user.
    index('member_user_idx').on(t.userId),
  ],
)
export const invitation = sqliteTable('invitation', {
  id: text().primaryKey(),
  organizationId: text('organization_id')
    .notNull()
    .references(() => organization.id, { onDelete: 'cascade' }),
  email: text().notNull(),
  role: text(),
  status: text().notNull().default('pending'),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  inviterId: text('inviter_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})
export const inviteLink = sqliteTable('invite_link', {
  id: text().primaryKey(),
  organizationId: text('organization_id')
    .notNull()
    .references(() => organization.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  role: text().notNull(),
  expiresAt: integer('expires_at').notNull(),
  revokedAt: integer('revoked_at'),
  createdBy: text('created_by').notNull(),
  createdAt: integer('created_at').notNull(),
})
