import { or, sql } from 'drizzle-orm'
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core'
import type { Database } from '@/server/db.server'
import { linkImagePath } from './link-image.schema'
import { link } from './link.table'

// Exact managed image URL match against saved links, allowing only query or fragment suffixes.
export function linkImageReferenced(db: Database, keyColumn: SQLiteColumn, appUrl: string) {
  const base = new URL(linkImagePath, appUrl)
  const prefixes = ['http:', 'https:'].map((protocol) => {
    const url = new URL(base)
    url.protocol = protocol
    return url.href
  })
  const reference = sql<string>`json_extract(${link.preview}, '$.image')`
  return db
    .select({ id: link.id })
    .from(link)
    .where(
      or(
        ...prefixes.map((prefix) => {
          const full = sql`${prefix} || ${keyColumn}`
          return sql`${reference} = ${full} OR substr(${reference}, 1, length(${full}) + 1) IN (${full} || '?', ${full} || '#')`
        }),
      ),
    )
}
