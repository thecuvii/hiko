import { and, eq, ne, or } from 'drizzle-orm'
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core'

type Columns = Record<
  'enabled' | 'ownershipVerified' | 'provider' | 'providerStatus' | 'dnsStatus' | 'tlsStatus',
  SQLiteColumn
>

// Query form of domainReady(); keep both rules in sync. Accepts the domain table or an alias of it.
export const domainReadyWhere = (table: Columns) =>
  and(
    ne(table.provider, 'example'),
    eq(table.enabled, true),
    eq(table.ownershipVerified, true),
    eq(table.providerStatus, 'active'),
    or(
      eq(table.provider, 'cloudflare-route'),
      and(eq(table.dnsStatus, 'active'), eq(table.tlsStatus, 'active')),
    ),
  )
