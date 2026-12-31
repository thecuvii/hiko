import { Effect } from 'effect'
import { and, eq, inArray, isNotNull, isNull, lt, ne, notExists, or } from 'drizzle-orm'
import { attempt } from '@/server/attempt'
import { createDb } from '@/server/db.server'
import { organization } from '@/modules/organizations/organization.table'
import { linkImageUploadLifetime } from './link-image.schema'
import { linkImageObject } from './link-image-object.table'
import { linkImageReferenced } from './link-image-referenced.server'

// Lets a completion that started before its upload expired finish before its row is swept.
const grace = 60_000
// D1 binds at most 100 parameters per query.
const batchSize = 50

// Removes revoked images, abandoned uploads, staged copies whose PUT URL has expired, and orphaned active
// images whose owning organization was deleted once no saved link references them.
export const sweepLinkImages = (env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const bucket = env.LINK_IMAGES
    if (!bucket) return 0
    const db = createDb(env.DB)
    const cutoff = Date.now() - linkImageUploadLifetime * 1000 - grace
    // Only scan links when active images exist whose owning organization was already deleted.
    const orphaned = and(
      eq(linkImageObject.state, 'active'),
      lt(linkImageObject.createdAt, cutoff),
      notExists(
        db
          .select({ id: organization.id })
          .from(organization)
          .where(eq(organization.id, linkImageObject.organizationId)),
      ),
    )
    const hasOrphan = yield* attempt(() =>
      db.select({ key: linkImageObject.key }).from(linkImageObject).where(orphaned).limit(1).get(),
    )
    if (hasOrphan) {
      // Filter unreferenced orphans before applying the batch limit so retained images cannot starve cleanup.
      const eligible = yield* attempt(() =>
        db
          .select({ key: linkImageObject.key })
          .from(linkImageObject)
          .where(and(orphaned, notExists(linkImageReferenced(db, linkImageObject.key, env.APP_URL))))
          .limit(batchSize),
      )
      if (eligible.length)
        yield* attempt(() =>
          db
            .update(linkImageObject)
            .set({ state: 'revoked' })
            .where(
              and(
                inArray(
                  linkImageObject.key,
                  eligible.map((row) => row.key),
                ),
                eq(linkImageObject.state, 'active'),
                notExists(linkImageReferenced(db, linkImageObject.key, env.APP_URL)),
              ),
            ),
        )
    }
    // A row with a staging key waits until its PUT URL expires, so a replayed upload cannot leave an untracked object.
    const expired = and(isNotNull(linkImageObject.stagingKey), lt(linkImageObject.createdAt, cutoff))
    const rows = yield* attempt(() =>
      db
        .select()
        .from(linkImageObject)
        .where(or(and(eq(linkImageObject.state, 'revoked'), isNull(linkImageObject.stagingKey)), expired))
        .limit(batchSize),
    )
    if (!rows.length) return 0
    const unused = rows.filter((row) => row.state !== 'active').map((row) => row.key)
    const published = rows.filter((row) => row.state === 'active')
    // Claim cleanup without losing its keys. Activation can win before this claim, but cannot apply after it.
    // A failed object deletion leaves revoked rows for the next maintenance run to retry.
    const claimed = unused.length
      ? yield* attempt(() =>
          db
            .update(linkImageObject)
            .set({ state: 'revoked' })
            .where(and(inArray(linkImageObject.key, unused), ne(linkImageObject.state, 'active')))
            .returning({ key: linkImageObject.key, stagingKey: linkImageObject.stagingKey }),
        )
      : []
    const objects = [
      ...claimed.flatMap((row) => [row.key, row.stagingKey ?? []].flat()),
      ...published.flatMap((row) => row.stagingKey ?? []),
    ]
    if (objects.length) yield* attempt(() => bucket.delete(objects))
    if (claimed.length)
      yield* attempt(() =>
        db.delete(linkImageObject).where(
          and(
            inArray(
              linkImageObject.key,
              claimed.map((row) => row.key),
            ),
            eq(linkImageObject.state, 'revoked'),
          ),
        ),
      )
    if (published.length)
      yield* attempt(() =>
        db
          .update(linkImageObject)
          .set({ stagingKey: null })
          .where(
            inArray(
              linkImageObject.key,
              published.map((row) => row.key),
            ),
          ),
      )
    return claimed.length + published.length
  })
