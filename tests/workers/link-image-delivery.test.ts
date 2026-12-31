import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { expect, it, vi } from 'vitest'
import { linkImageObject } from '@/modules/links/link-image-object.table'
import { createDb } from '@/server/db.server'
import { handleRequest } from '@/server/request.server'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

const png = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0])
const key = 'previews/00000000-0000-4000-8000-000000000001.png'

async function request(path: string, init?: RequestInit, host = env.APP_URL) {
  const context = createExecutionContext()
  const render = vi.fn(async () => new Response('management application'))
  const response = await handleRequest(new Request(`${host}${path}`, init), env, context, render)
  await waitOnExecutionContext(context)
  return { response, render }
}

async function register(state: typeof linkImageObject.$inferInsert.state = 'active') {
  await createDb(env.DB).insert(linkImageObject).values({
    key,
    organizationId: 'delivery-organization',
    state,
    createdAt: Date.now(),
  })
}

it('serves an active PNG from the real local R2 bucket for GET and HEAD without authentication', async () => {
  await register()
  await env.LINK_IMAGES!.put(key, png, { httpMetadata: { contentType: 'image/png' } })

  const get = (await request(`/link-images/${key}`)).response
  expect(get.status).toBe(200)
  expect(new Uint8Array(await get.arrayBuffer())).toEqual(png)
  expect(get.headers.get('Content-Type')).toBe('image/png')
  expect(get.headers.get('Content-Length')).toBe(String(png.byteLength))
  expect(get.headers.get('ETag')).toMatch(/^"[a-f0-9]+"$/)
  expect(get.headers.get('Cache-Control')).toBe('public, max-age=3600')
  expect(get.headers.get('Content-Security-Policy')).toBe("default-src 'none'; sandbox")
  expect(get.headers.get('X-Content-Type-Options')).toBe('nosniff')

  const head = (await request(`/link-images/${key}`, { method: 'HEAD' })).response
  expect(head.status).toBe(200)
  expect(head.body).toBeNull()
  expect(head.headers.get('Content-Length')).toBe(String(png.byteLength))
  expect(head.headers.get('ETag')).toBe(get.headers.get('ETag'))
})

it.each(['pending', 'publishing', 'revoked'] as const)(
  'rejects a %s registry object even when R2 contains it',
  async (state) => {
    await register(state)
    await env.LINK_IMAGES!.put(key, png)
    expect((await request(`/link-images/${key}`)).response.status).toBe(404)
  },
)

it('keys the edge cache by path so query strings cannot bypass it', async () => {
  await register()
  await env.LINK_IMAGES!.put(key, png, { httpMetadata: { contentType: 'image/png' } })
  const first = (await request(`/link-images/${key}`)).response
  expect(first.status).toBe(200)
  await first.arrayBuffer()
  await env.LINK_IMAGES!.delete(key)

  const cached = (await request(`/link-images/${key}?bypass=1`)).response
  expect(cached.status).toBe(200)
  expect(new Uint8Array(await cached.arrayBuffer())).toEqual(png)
})

it('answers a matching conditional request with 304 and no body', async () => {
  await register()
  await env.LINK_IMAGES!.put(key, png)
  const etag = (await request(`/link-images/${key}`)).response.headers.get('ETag') ?? ''
  for (const header of [etag, `W/${etag}`, `"other", ${etag}`, '*']) {
    const { response } = await request(`/link-images/${key}`, { headers: { 'If-None-Match': header } })
    expect(response.status, header).toBe(304)
    expect(response.body).toBeNull()
    expect(response.headers.get('ETag')).toBe(etag)
  }
  expect(
    (await request(`/link-images/${key}`, { headers: { 'If-None-Match': '"other"' } })).response.status,
  ).toBe(200)
})

it('rejects staged, unknown, missing, and malformed image paths', async () => {
  const staged = 'pending/00000000-0000-4000-8000-000000000002.png'
  await env.LINK_IMAGES!.put(staged, png)
  await register('active')
  for (const path of [
    `/link-images/${staged}`,
    '/link-images/previews/00000000-0000-4000-8000-000000000099.png',
    `/link-images/${key.replace('.png', '.gif')}`,
    '/link-images/previews/not-a-uuid.png',
    '/link-images/previews/%2e%2e%2fsecret.png',
  ])
    expect((await request(path)).response.status, path).toBe(404)
})

it('returns 404 when an active registry row has no corresponding R2 object and 405 for POST', async () => {
  await register()
  expect((await request(`/link-images/${key}`)).response.status).toBe(404)
  const post = (await request(`/link-images/${key}`, { method: 'POST' })).response
  expect(post.status).toBe(405)
  expect(post.headers.get('Cache-Control')).toBe('no-store')
})

it('never serves image objects or the management app from short or unknown hosts', async () => {
  await register()
  await env.LINK_IMAGES!.put(key, png)
  for (const host of ['https://short.example.test', 'https://unknown.example.test']) {
    const { response, render } = await request(`/link-images/${key}`, undefined, host)
    expect(response.status).toBe(404)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(response.headers.get('Content-Type')).toContain('text/html')
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(render).not.toHaveBeenCalled()
    expect(await response.text()).not.toContain('management application')
  }
})
