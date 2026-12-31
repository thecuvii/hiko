import { env } from 'cloudflare:workers'
import { Effect } from 'effect'
import { S3mini } from 's3mini'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { eq } from 'drizzle-orm'
import { Actor } from '@/modules/auth/actor.server'
import { audit } from '@/modules/audit/audit.table'
import { linkImageUpload } from '@/modules/links/link-image-upload.server'
import { linkImageObject } from '@/modules/links/link-image-object.table'
import { linkImageHeaderBytes, maxLinkImageBytes } from '@/modules/links/link-image.schema'
import { organization } from '@/modules/organizations/organization.table'
import { createDb } from '@/server/db.server'
import { runEffect } from '@/server/run-effect.server'

const storage = {
  ...env,
  LINK_IMAGE_S3_ENDPOINT: 'https://storage.example.test/hiko',
  LINK_IMAGE_S3_ACCESS_KEY_ID: 'test-only-key',
  LINK_IMAGE_S3_SECRET_ACCESS_KEY: 'test-only-secret',
}
const owner = {
  type: 'user' as const,
  id: 'image-owner',
  userId: 'image-owner',
  name: 'Image owner',
  organizationId: 'image-workspace',
  role: 'owner' as const,
  scopes: null,
  instanceAdmin: false,
}
// A PNG signature and IHDR chunk with the given size, padded to 68 bytes.
const png = (width = 1200, height = 630) => {
  const bytes = new Uint8Array(68)
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82])
  const view = new DataView(bytes.buffer)
  view.setUint32(16, width)
  view.setUint32(20, height)
  return bytes
}
const begin = { action: 'begin', type: 'image/png', size: 68 }
const run = (input: unknown, actor: typeof Actor.Service = owner, bindings = storage) =>
  runEffect(linkImageUpload(input, bindings).pipe(Effect.provideService(Actor, actor)))
async function prepare() {
  const result = await run(begin)
  if (result.action !== 'begin') throw new Error('Expected a prepared upload')
  return result
}
function staged(headers: Record<string, string> = {}, body = png()) {
  return vi.spyOn(S3mini.prototype, 'getObjectRaw').mockResolvedValue(
    new Response(body, {
      status: 206,
      headers: {
        'content-type': 'image/png',
        'content-length': '68',
        'content-range': 'bytes 0-67/68',
        etag: '"original"',
        ...headers,
      },
    }),
  )
}
const stagingKey = (upload: { url: string }) => new URL(upload.url).pathname.slice('/hiko/'.length)
const removals = () =>
  vi.spyOn(S3mini.prototype, 'deleteObject').mockResolvedValue({ key: 'removed', deleted: true })
beforeEach(() =>
  createDb(env.DB)
    .insert(organization)
    .values({ id: owner.organizationId, name: 'Images', slug: owner.organizationId, createdAt: new Date() }),
)
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('issues a five-minute PUT signed for type and exact file length, not a public key', async () => {
  const result = await prepare()
  const url = new URL(result.url)
  expect(url.pathname).toMatch(/^\/hiko\/pending\/[a-f0-9-]{36}\.png$/)
  expect(url.searchParams.get('X-Amz-Expires')).toBe('300')
  expect(url.searchParams.get('X-Amz-SignedHeaders')).toBe('content-length;content-type;host')
  expect(result.type).toBe('image/png')
})

it('rejects unauthorized callers and missing storage before signing anything', async () => {
  const sign = vi.spyOn(S3mini.prototype, 'getPresignedUrl')
  await expect(run(begin, { ...owner, role: 'viewer' })).rejects.toMatchObject({ status: 403 })
  await expect(run(begin, { ...owner, scopes: ['links:read'] })).rejects.toMatchObject({ status: 403 })
  await expect(run(begin, owner, { ...storage, LINK_IMAGE_S3_SECRET_ACCESS_KEY: '' })).rejects.toMatchObject({
    status: 503,
    message: 'Image uploads are not configured.',
  })
  expect(sign).not.toHaveBeenCalled()
})

it.each([0, maxLinkImageBytes + 1, 1.5])('rejects an invalid declared size %s', async (size) => {
  await expect(run({ ...begin, size })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
})

it('rejects SVG and insecure or credential-bearing production storage', async () => {
  await expect(run({ ...begin, type: 'image/svg+xml' })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
  await expect(
    run(begin, owner, {
      ...storage,
      ENVIRONMENT: 'production',
      LINK_IMAGE_S3_ENDPOINT: 'http://storage.example/hiko',
    }),
  ).rejects.toMatchObject({ status: 503 })
  await expect(
    run(begin, owner, { ...storage, LINK_IMAGE_S3_ENDPOINT: 'https://user:password@storage.example/hiko' }),
  ).rejects.toMatchObject({ status: 503 })
})

it('only completes an upload begun in the same workspace', async () => {
  const upload = await prepare()
  const get = vi.spyOn(S3mini.prototype, 'getObjectRaw')
  for (const id of [upload.id, upload.id.replace(/^previews\/./, 'previews/0')])
    await expect(
      run(
        { action: 'complete', id },
        { ...owner, organizationId: id === upload.id ? 'another-workspace' : owner.organizationId },
      ),
    ).rejects.toMatchObject({ code: 'UPLOAD_EXPIRED' })
  await expect(run({ action: 'complete', id: 'pending/upload.png' })).rejects.toMatchObject({
    code: 'INVALID_INPUT',
  })
  expect(get).not.toHaveBeenCalled()
})

it('rejects completion at the exact expiration boundary without reading storage', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  const upload = await prepare()
  vi.setSystemTime(Date.now() + 300_000)
  const get = vi.spyOn(S3mini.prototype, 'getObjectRaw')
  await expect(run({ action: 'complete', id: upload.id })).rejects.toMatchObject({
    code: 'UPLOAD_EXPIRED',
  })
  expect(get).not.toHaveBeenCalled()
})

it('verifies the header range, publishes to a new key and audits the uploader', async () => {
  const upload = await prepare()
  const get = staged()
  const copy = vi.spyOn(S3mini.prototype, 'copyObject').mockResolvedValue({ etag: '"published"' })
  const remove = removals()
  const result = await run({ action: 'complete', id: upload.id })
  expect(result.action).toBe('complete')
  if (result.action !== 'complete') return
  expect(result.image).toMatch(/^http:\/\/localhost:3000\/link-images\/previews\/[a-f0-9-]{36}\.png$/)
  const key = new URL(result.image).pathname.slice('/link-images/'.length)
  expect(get).toHaveBeenCalledWith(stagingKey(upload), false, 0, linkImageHeaderBytes)
  expect(copy).toHaveBeenCalledWith(stagingKey(upload), key, {
    metadataDirective: 'REPLACE',
    contentType: 'image/png',
    additionalHeaders: { 'x-amz-copy-source-if-match': '"original"' },
  })
  expect(remove).toHaveBeenCalledWith(stagingKey(upload))
  expect(remove).not.toHaveBeenCalledWith(key)
  const db = createDb(env.DB)
  expect(await db.select().from(linkImageObject).where(eq(linkImageObject.key, key)).get()).toMatchObject({
    state: 'active',
    stagingKey: stagingKey(upload),
  })
  expect(await db.select().from(audit).where(eq(audit.targetId, key)).all()).toMatchObject([
    { action: 'link_image.published', actorId: owner.id, targetLabel: result.image },
  ])
})

it('publishes each upload at most once', async () => {
  const upload = await prepare()
  staged()
  const copy = vi.spyOn(S3mini.prototype, 'copyObject').mockResolvedValue({ etag: '"published"' })
  removals()
  await run({ action: 'complete', id: upload.id })
  await expect(run({ action: 'complete', id: upload.id })).rejects.toMatchObject({
    code: 'UPLOAD_EXPIRED',
  })
  expect(copy).toHaveBeenCalledTimes(1)
})

it.each<[string, Record<string, string>, Uint8Array<ArrayBuffer>]>([
  ['a different stored type', { 'content-type': 'image/jpeg' }, png()],
  ['a truncated read', { 'content-length': '67' }, png()],
  ['a missing ETag', { etag: '' }, png()],
  ['disguised HTML', {}, new TextEncoder().encode(`<svg onload="alert(1)">${' '.repeat(45)}`)],
  ['a PNG without a header chunk', {}, png().fill(0, 12)],
  ['an image wider than 8192 pixels', {}, png(8193, 630)],
  ['an image without pixels', {}, png(0, 630)],
])('rejects %s and removes the staged and published objects', async (_, headers, body) => {
  const upload = await prepare()
  staged(headers, body)
  const copy = vi.spyOn(S3mini.prototype, 'copyObject')
  const remove = removals()
  await expect(run({ action: 'complete', id: upload.id })).rejects.toMatchObject({
    code: 'INVALID_IMAGE',
  })
  expect(copy).not.toHaveBeenCalled()
  expect(remove).toHaveBeenCalledWith(stagingKey(upload))
})

it('removes the staged and published objects when the conditional copy fails', async () => {
  const upload = await prepare()
  staged()
  vi.spyOn(S3mini.prototype, 'copyObject').mockRejectedValue(new Error('PreconditionFailed'))
  const remove = removals()
  await expect(run({ action: 'complete', id: upload.id })).rejects.toMatchObject({
    status: 503,
    message: 'The uploaded image changed or could not be published. Choose the image again.',
  })
  expect(remove).toHaveBeenCalledWith(stagingKey(upload))
  expect(remove).toHaveBeenCalledTimes(2)
  expect(await createDb(env.DB).select().from(audit).all()).toEqual([])
})

it('rate limits starting uploads across the whole workspace, but not completing them', async () => {
  const limit = vi.fn(async (_options: RateLimitOptions) => ({ success: true }))
  const limited = { ...storage, LINK_IMAGE_UPLOAD_RATE_LIMITER: { limit } }
  const upload = await run(begin, { ...owner, id: 'other-owner' }, limited)
  if (upload.action !== 'begin') throw new Error('Expected a prepared upload')
  limit.mockResolvedValueOnce({ success: false })
  await expect(run(begin, owner, limited)).rejects.toMatchObject({ code: 'RATE_LIMITED', status: 429 })
  expect(limit.mock.calls).toEqual([[{ key: owner.organizationId }], [{ key: owner.organizationId }]])
  staged()
  vi.spyOn(S3mini.prototype, 'copyObject').mockResolvedValue({ etag: '"published"' })
  removals()
  const completed = await run({ action: 'complete', id: upload.id }, { ...owner, id: 'other-owner' }, limited)
  expect(completed.action).toBe('complete')
  expect(limit).toHaveBeenCalledTimes(2)
})
