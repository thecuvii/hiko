import { and, eq, notExists, or, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/sqlite-core'
import { domain } from './domain.table'

// Used inside the write statement so concurrent connections cannot claim overlapping paths.
export function domainAddressAvailable(hostname: string, basePath: string) {
  const occupied = alias(domain, 'occupied_domain')
  const overlaps = or(
    eq(occupied.basePath, ''),
    sql`${basePath} = ''`,
    eq(occupied.basePath, basePath),
    sql`substr(${basePath}, 1, length(${occupied.basePath}) + 1) = ${occupied.basePath} || '/'`,
    sql`substr(${occupied.basePath}, 1, length(${basePath}) + 1) = ${basePath} || '/'`,
  )
  return notExists(
    sql`(SELECT 1 FROM ${domain} AS ${sql.identifier('occupied_domain')} WHERE ${and(eq(occupied.hostname, hostname), overlaps)})`,
  )
}
