import { sql } from 'drizzle-orm'
import { domain } from './domain.table'

// INSERT SELECT needs explicit values for every column, including encoded booleans and JSON.
export function domainInsertSelection(record: typeof domain.$inferInsert) {
  return {
    id: sql<string>`${record.id}`.as('id'),
    organizationId: sql<string>`${record.organizationId}`.as('organization_id'),
    hostname: sql<string>`${record.hostname}`.as('hostname'),
    basePath: sql<string>`${record.basePath ?? ''}`.as('base_path'),
    provider: sql<typeof record.provider>`${record.provider}`.as('provider'),
    zoneId: sql<string | null>`${record.zoneId ?? null}`.as('zone_id'),
    providerId: sql<string | null>`${record.providerId ?? null}`.as('provider_id'),
    ownershipToken: sql<string>`${record.ownershipToken}`.as('ownership_token'),
    ownershipVerified:
      sql<boolean>`${sql.param(record.ownershipVerified ?? false, domain.ownershipVerified)}`.as(
        'ownership_verified',
      ),
    dnsStatus: sql<string>`${record.dnsStatus ?? 'pending'}`.as('dns_status'),
    tlsStatus: sql<string>`${record.tlsStatus ?? 'pending'}`.as('tls_status'),
    providerStatus: sql<string>`${record.providerStatus ?? 'pending'}`.as('provider_status'),
    validationRecords: sql<
      NonNullable<typeof record.validationRecords>
    >`${sql.param(record.validationRecords ?? [], domain.validationRecords)}`.as('validation_records'),
    enabled: sql<boolean>`${sql.param(record.enabled ?? true, domain.enabled)}`.as('enabled'),
    isDefault: sql<boolean>`${sql.param(record.isDefault ?? false, domain.isDefault)}`.as('is_default'),
    fallbackUrl: sql<string | null>`${record.fallbackUrl ?? null}`.as('fallback_url'),
    lastError: sql<string | null>`${record.lastError ?? null}`.as('last_error'),
    alert: sql<'pending' | 'sent' | null>`${record.alert ?? null}`.as('alert'),
    nextCheckAt: sql<number>`${record.nextCheckAt}`.as('next_check_at'),
    lastCheckedAt: sql<number | null>`${record.lastCheckedAt ?? null}`.as('last_checked_at'),
    createdAt: sql<number>`${record.createdAt}`.as('created_at'),
  }
}
