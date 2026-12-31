import { Effect, Schema } from 'effect'
import { S3mini } from 's3mini'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { and, eq, gt, isNotNull, sql } from 'drizzle-orm'
import { authorize } from '@/modules/auth/authorize.server'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { AppError } from '@/server/app-error'
import { createDb } from '@/server/db.server'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { audit } from '@/modules/audit/audit.table'
import {
  LinkImageUploadInput,
  LinkImageType,
  linkImageHeaderBytes,
  linkImagePath,
  linkImageUploadLifetime,
  maxLinkImageBytes,
  maxLinkImageSide,
} from './link-image.schema'
import { linkImageType } from './link-image-type'
import { linkImageDimensions } from './link-image-dimensions'
import { validDestination } from './valid-destination'
import { linkImageObject } from './link-image-object.table'

const decode = <A, I>(schema: Schema.Codec<A, I>, value: unknown) =>
  Schema.decodeUnknownEffect(schema)(value).pipe(
    Effect.mapError(
      () => new AppError({ code: 'INVALID_INPUT', message: 'Invalid image upload request.', status: 400 }),
    ),
  )
const invalidImage = () =>
  fail('INVALID_IMAGE', 'Use a PNG, JPEG or WebP image up to 5 MB and 8192 pixels per side.', 400)
// Leftovers are swept by maintenance when this best-effort removal fails.
const removeObjects = (s3: S3mini, keys: string[]) =>
  Effect.forEach(keys, (key) => attempt(() => s3.deleteObject(key)), { discard: true }).pipe(
    Effect.catch((error) => diagnoseFailure('link-image.cleanup', error)),
  )

// s3mini stays server-only; the browser receives a short-lived PUT capability, not storage credentials.
export const linkImageUpload = (input: unknown, env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    const data = yield* decode(LinkImageUploadInput, input)
    const {
      LINK_IMAGE_S3_ENDPOINT: endpoint,
      LINK_IMAGE_S3_ACCESS_KEY_ID: accessKeyId,
      LINK_IMAGE_S3_SECRET_ACCESS_KEY: secretAccessKey,
    } = env
    if (!endpoint || !accessKeyId || !secretAccessKey)
      return yield* fail('UNAVAILABLE', 'Image uploads are not configured.', 503)
    // Only this Worker serves published images, so revocation and the active-only check always apply.
    const publicBase = new URL(linkImagePath, env.APP_URL).href
    if (
      [endpoint, publicBase].some(
        (value) =>
          !validDestination(value) ||
          !!new URL(value).search ||
          !!new URL(value).hash ||
          (env.ENVIRONMENT === 'production' && new URL(value).protocol !== 'https:'),
      )
    )
      return yield* fail('UNAVAILABLE', 'Image upload storage is misconfigured.', 503)
    const db = createDb(env.DB)
    const s3 = new S3mini({
      accessKeyId,
      secretAccessKey,
      endpoint,
      region: 'auto',
      requestAbortTimeout: 10_000,
    })
    if (data.action === 'begin') {
      const limit = yield* attempt(() =>
        env.LINK_IMAGE_UPLOAD_RATE_LIMITER.limit({ key: actor.organizationId }),
      )
      if (!limit.success)
        return yield* fail('RATE_LIMITED', 'Too many image upload requests. Try again in one minute.', 429)
      const extension = data.type.slice('image/'.length)
      // Published under a fresh key, so replaying the temporary PUT URL cannot overwrite a served image.
      const key = `previews/${crypto.randomUUID()}.${extension}`
      const stagingKey = `pending/${crypto.randomUUID()}.${extension}`
      const now = Date.now()
      yield* attempt(() =>
        db.insert(linkImageObject).values({
          key,
          stagingKey,
          organizationId: actor.organizationId,
          createdAt: now,
        }),
      )
      const url = yield* attempt(
        () =>
          s3.getPresignedUrl(
            'PUT',
            stagingKey,
            linkImageUploadLifetime,
            {},
            { 'Content-Type': data.type, 'Content-Length': String(data.size) },
          ),
        'The image upload could not be prepared.',
      )
      return { action: 'begin' as const, url, id: key, type: data.type }
    }

    const key = data.id
    // The presigned PUT pinned this type and exact length, so the stored object must match them.
    const type = yield* decode(LinkImageType, `image/${key.slice(key.lastIndexOf('.') + 1)}`)
    const row = (state: 'pending' | 'publishing') =>
      and(
        eq(linkImageObject.key, key),
        eq(linkImageObject.organizationId, actor.organizationId),
        eq(linkImageObject.state, state),
      )
    // Claiming the row makes each upload publish at most once, even under concurrent completions.
    const claimed = yield* attempt(() =>
      db
        .update(linkImageObject)
        .set({ state: 'publishing' })
        .where(
          and(
            row('pending'),
            isNotNull(linkImageObject.stagingKey),
            gt(linkImageObject.createdAt, Date.now() - linkImageUploadLifetime * 1000),
          ),
        )
        .returning({ stagingKey: linkImageObject.stagingKey })
        .get(),
    )
    if (!claimed?.stagingKey)
      return yield* fail('UPLOAD_EXPIRED', 'The image upload expired. Choose the image again.', 400)
    const stagingKey = claimed.stagingKey
    const image = new URL(key, publicBase).href

    return yield* Effect.gen(function* () {
      const response = yield* attempt(
        () => s3.getObjectRaw(stagingKey, false, 0, linkImageHeaderBytes),
        'The uploaded image could not be verified. Choose the image again.',
      )
      const range = /^bytes 0-\d+\/(\d+)$/.exec(response.headers.get('content-range') ?? '')
      const length = Number(response.headers.get('content-length'))
      const etag = response.headers.get('etag')
      if (!(length > 0 && length <= linkImageHeaderBytes)) {
        yield* attempt(async () => response.body?.cancel())
        return yield* invalidImage()
      }
      const bytes = new Uint8Array(yield* attempt(() => response.arrayBuffer()))
      const size = range ? Number(range[1]) : response.status === 200 ? length : 0
      const dimensions = linkImageDimensions(bytes, type)
      if (
        !(size > 0 && size <= maxLinkImageBytes) ||
        bytes.byteLength !== length ||
        response.headers.get('content-type')?.split(';')[0] !== type ||
        linkImageType(bytes) !== type ||
        !dimensions ||
        dimensions.width > maxLinkImageSide ||
        dimensions.height > maxLinkImageSide ||
        !etag
      )
        return yield* invalidImage()
      yield* attempt(
        () =>
          s3.copyObject(stagingKey, key, {
            metadataDirective: 'REPLACE',
            contentType: type,
            additionalHeaders: { 'x-amz-copy-source-if-match': etag },
          }),
        'The uploaded image changed or could not be published. Choose the image again.',
      )
      // Maintenance may have swept a claim that outlived the upload; the audit entry needs the activation.
      const [, activated] = yield* attempt(() =>
        db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'link_image.published', {
                  organizationId: linkImageObject.organizationId,
                  id: linkImageObject.key,
                  label: sql<string>`${image}`.as('target_label'),
                }),
              )
              .from(linkImageObject)
              .where(row('publishing')),
          ),
          db
            .update(linkImageObject)
            .set({ state: 'active' })
            .where(row('publishing'))
            .returning({ key: linkImageObject.key }),
        ]),
      )
      if (!activated.length)
        return yield* fail('UPLOAD_EXPIRED', 'The image upload expired. Choose the image again.', 400)
      // The staging key stays recorded until the PUT URL expires; maintenance removes any replayed copy.
      yield* removeObjects(s3, [stagingKey])
      return { action: 'complete' as const, image }
    }).pipe(Effect.tapError(() => removeObjects(s3, [stagingKey, key])))
  })
