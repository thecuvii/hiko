import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { organization } from '@/modules/organizations/organization.table'

export const domain = sqliteTable(
  'domain',
  {
    id: text().primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    hostname: text().notNull(),
    basePath: text('base_path').notNull().default(''),
    // Example domains are sample data: never provisioned, checked or served.
    provider: text({
      enum: ['cloudflare-worker', 'cloudflare-saas', 'cloudflare-route', 'example'],
    }).notNull(),
    zoneId: text('zone_id'),
    providerId: text('provider_id'),
    ownershipToken: text('ownership_token').notNull(),
    ownershipVerified: integer('ownership_verified', { mode: 'boolean' }).notNull().default(false),
    dnsStatus: text('dns_status').notNull().default('pending'),
    tlsStatus: text('tls_status').notNull().default('pending'),
    providerStatus: text('provider_status').notNull().default('pending'),
    validationRecords: text('validation_records', { mode: 'json' })
      .$type<Array<{ type: string; name: string; value: string }>>()
      .notNull()
      .default([]),
    enabled: integer({ mode: 'boolean' }).notNull().default(true),
    isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
    // Where visitors go instead of the not-found or unavailable page: the root, unknown and gone short codes.
    fallbackUrl: text('fallback_url'),
    lastError: text('last_error'),
    // Owners hear once per failure: pending until an alert email is delivered, then sent until the domain recovers.
    alert: text({ enum: ['pending', 'sent'] }),
    nextCheckAt: integer('next_check_at').notNull(),
    lastCheckedAt: integer('last_checked_at'),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [
    uniqueIndex('domain_address_unique').on(t.hostname, t.basePath),
    index('domain_org_idx').on(t.organizationId),
    index('domain_check_idx').on(t.nextCheckAt),
    uniqueIndex('domain_id_org_unique').on(t.id, t.organizationId),
    // An organization has at most one default domain.
    uniqueIndex('domain_default_unique')
      .on(t.organizationId)
      .where(sql`is_default = 1`),
  ],
)

// Persisted leases serialize provider checks and deletion across Worker isolates.
export const domainOperation = sqliteTable('domain_operation', {
  domainId: text('domain_id')
    .primaryKey()
    .references(() => domain.id, { onDelete: 'cascade' }),
  token: text().notNull(),
  expiresAt: integer('expires_at').notNull(),
})

// One row per provider check, kept for 30 days. Reasons are classified codes, never provider text.
export const domainCheck = sqliteTable(
  'domain_check',
  {
    id: text().primaryKey(),
    domainId: text('domain_id')
      .notNull()
      .references(() => domain.id, { onDelete: 'cascade' }),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    checkedAt: integer('checked_at').notNull(),
    // `pending` is a setup step still waiting: neither a pass nor a failure.
    outcome: text({ enum: ['ok', 'failed', 'pending'] }).notNull(),
    reason: text(),
  },
  (t) => [
    index('domain_check_org_idx').on(t.organizationId, t.checkedAt),
    index('domain_check_domain_idx').on(t.domainId, t.checkedAt),
    index('domain_check_checked_idx').on(t.checkedAt),
  ],
)
