import { Effect } from 'effect'
import { and, eq, lt, notExists, or, sql } from 'drizzle-orm'
import { authorize } from '@/modules/auth/authorize.server'
import { audit } from '@/modules/audit/audit.table'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { attempt } from '@/server/attempt'
import { createDb } from '@/server/db.server'
import { fail } from '@/server/fail'
import { linkImageObject } from './link-image-object.table'
import { linkImagePath, linkImageUploadLifetime } from './link-image.schema'
import { link } from './link.table'

// Explicit deletion only: saved references, including archived links and public cross-org reuse, are retained.
export const revokeLinkImage = (filename: string, env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    if (!/^[a-f0-9-]{36}\.(png|jpeg|webp)$/.test(filename))
      return yield* fail('INVALID_INPUT', 'Use the uploaded image filename.', 400)
    const db = createDb(env.DB)
    const key = `previews/${filename}`
    const image = new URL(`${linkImagePath}${key}`, env.APP_URL)
    const urls = ['http:', 'https:'].map((protocol) => {
      const url = new URL(image)
      url.protocol = protocol
      return url.href
    })
    const reference = sql<string>`json_extract(${link.preview}, '$.image')`
    const referenced = db
      .select({ id: link.id })
      .from(link)
      .where(
        or(
          ...urls.map(
            (url) =>
              sql`${reference} = ${url} OR substr(${reference}, 1, ${url.length + 1}) IN (${`${url}?`}, ${`${url}#`})`,
          ),
        ),
      )
    const owned = and(eq(linkImageObject.key, key), eq(linkImageObject.organizationId, actor.organizationId))
    // Keep the upload/draft window and the completion grace used by maintenance.
    const protectedBefore = Date.now() - linkImageUploadLifetime * 1000 - 60_000
    const eligible = and(
      owned,
      eq(linkImageObject.state, 'active'),
      lt(linkImageObject.createdAt, protectedBefore),
      notExists(referenced),
    )
    const [, revoked] = yield* attempt(() =>
      db.batch([
        db.insert(audit).select(
          db
            .select(
              auditSelection(actor, 'link_image.revoked', {
                organizationId: linkImageObject.organizationId,
                id: linkImageObject.key,
                label: linkImageObject.key,
              }),
            )
            .from(linkImageObject)
            .where(eligible),
        ),
        db
          .update(linkImageObject)
          .set({ state: 'revoked' })
          .where(eligible)
          .returning({ key: linkImageObject.key }),
      ]),
    )
    if (revoked.length) return { ok: true }
    const row = yield* attempt(() =>
      db
        .select({ state: linkImageObject.state, createdAt: linkImageObject.createdAt })
        .from(linkImageObject)
        .where(owned)
        .get(),
    )
    if (!row) return yield* fail('NOT_FOUND', 'Image not found.', 404)
    if (row.state === 'revoked') return { ok: true }
    if (row.state !== 'active' || row.createdAt >= protectedBefore)
      return yield* fail(
        'IMAGE_UPLOAD_IN_PROGRESS',
        'The image upload is still protected. Try again later.',
        409,
      )
    return yield* fail(
      'IMAGE_IN_USE',
      'A saved link still uses this image. Remove its image reference first.',
      409,
    )
  })
