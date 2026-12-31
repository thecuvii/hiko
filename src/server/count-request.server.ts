import { lt, or, sql } from 'drizzle-orm'
import { rateLimit } from '@/modules/auth/auth.table'
import { attempt } from './attempt'
import type { Database } from './db.server'

// Counts a request in a fixed one-minute window; a full bucket returns maximum + 1 without being updated.
export const countRequest = (db: Database, bucket: string, maximum: number) => {
  const now = Date.now()
  const windowStart = now - 60_000
  // A request after the window starts a new count; drizzle has no CASE builder, so these stay fragments.
  return attempt(async () => {
    const row = await db
      .insert(rateLimit)
      .values({ id: bucket, key: bucket, count: 1, lastRequest: now })
      .onConflictDoUpdate({
        target: rateLimit.key,
        set: {
          count: sql`CASE WHEN ${rateLimit.lastRequest} < ${windowStart} THEN 1 ELSE ${rateLimit.count} + 1 END`,
          lastRequest: sql`CASE WHEN ${rateLimit.lastRequest} < ${windowStart} THEN ${now} ELSE ${rateLimit.lastRequest} END`,
        },
        setWhere: or(lt(rateLimit.lastRequest, windowStart), lt(rateLimit.count, maximum)),
      })
      .returning({ count: rateLimit.count })
      .get()
    return row?.count ?? maximum + 1
  })
}
