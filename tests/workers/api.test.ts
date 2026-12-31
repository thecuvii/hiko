import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { expect, it, vi } from 'vitest'
import { handleRequest } from '@/server/request.server'
import { createApiClient } from '@/modules/api/create-api-client'
import { unwrap } from '@/modules/api/unwrap'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

const fetchApi = async (path: string, init?: RequestInit, host = env.APP_URL) => {
  const context = createExecutionContext()
  const response = await handleRequest(
    new Request(`${host}${path}`, init),
    env,
    context,
    async () => new Response('management'),
  )
  await waitOnExecutionContext(context)
  return response
}

it('keeps API routes isolated to the management hostname', async () => {
  expect((await fetchApi('/api/session', undefined, 'https://unknown.example.com')).status).toBe(404)
  expect((await fetchApi('/api/session')).status).toBe(200)
})

it('preserves null sessions and empty successes while rejecting API errors', async () => {
  const client = createApiClient(env.APP_URL, {
    fetch: async (input, init) => {
      const request = new Request(input as RequestInfo, init)
      return fetchApi(new URL(request.url).pathname, { method: request.method, headers: request.headers })
    },
  })
  expect(await unwrap(client.session.get())).toEqual({ session: null })
  await expect(unwrap(Promise.resolve({ data: undefined, error: null }))).resolves.toBeUndefined()
  await expect(unwrap(client.organizations({ organizationId: 'missing' }).links.get())).rejects.toThrow()
})

it('rejects cross-site cookie mutations before business authentication', async () => {
  const response = await fetchApi('/api/organizations/example/links', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
    body: JSON.stringify({ domainId: 'domain', destination: 'https://example.com' }),
  })
  expect(response.status).toBe(403)
  expect(await response.json()).toEqual({
    error: { code: 'INVALID_ORIGIN', message: 'Invalid request origin.' },
  })
})

it('accepts a bodyless DELETE without requiring a JSON content type', async () => {
  const response = await fetchApi('/api/organizations/example/invite-links/missing', {
    method: 'DELETE',
    headers: { origin: new URL(env.APP_URL).origin },
    body: new ReadableStream({
      start(controller) {
        controller.close()
      },
    }),
  })
  // Reaches authentication, rather than rejecting the transport's empty stream.
  expect(response.status).toBe(401)
})

it('returns generic validation errors without echoing input', async () => {
  const response = await fetchApi('/api/invite-links/preview', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: new URL(env.APP_URL).origin },
    body: JSON.stringify({ token: '' }),
  })
  expect(response.status).toBe(422)
  const text = await response.text()
  expect(text).toContain('The request is invalid.')
  expect(text).not.toContain('token')
})

it('validates the analytics query with the shared filter schema before authentication', async () => {
  const query = (search: string) => fetchApi(`/api/organizations/org/analytics?${search}`)
  expect((await query('range=2d&tz=UTC')).status).toBe(422)
  expect((await query('range=7d&tz=UTC&bots=maybe')).status).toBe(422)
  expect((await query('range=7d&tz=UTC&bots=true')).status).toBe(401)
})

it('bounds JSON at the parser stream and sanitizes malformed JSON errors', async () => {
  const headers = { 'content-type': 'application/json', origin: new URL(env.APP_URL).origin }
  expect(
    (
      await fetchApi('/api/invite-links/preview', {
        method: 'POST',
        headers: { ...headers, 'content-type': 'text/plain' },
        body: 'x'.repeat(70_000),
      })
    ).status,
  ).toBe(415)
  const oversized = await fetchApi('/api/invite-links/preview', {
    method: 'POST',
    headers,
    body: JSON.stringify({ token: 'x'.repeat(65_536) }),
  })
  expect(oversized.status).toBe(413)
  expect(await oversized.json()).toEqual({
    error: { code: 'BODY_TOO_LARGE', message: 'The request is too large.' },
  })

  const importWithinItsLargerLimit = await fetchApi('/api/organizations/example/links/import', {
    method: 'POST',
    headers,
    body: JSON.stringify({ dryRun: true, links: ['x'.repeat(70_000)] }),
  })
  expect(importWithinItsLargerLimit.status).toBe(401)
  const oversizedImport = await fetchApi('/api/organizations/example/links/import', {
    method: 'POST',
    headers,
    body: JSON.stringify({ dryRun: true, links: ['x'.repeat(1_100_000)] }),
  })
  expect(oversizedImport.status).toBe(413)

  const malformed = await fetchApi('/api/invite-links/preview', {
    method: 'POST',
    headers,
    body: '{"private":"destination.example",',
  })
  expect(malformed.status).toBe(400)
  const text = await malformed.text()
  expect(text).toContain('The request is invalid.')
  expect(text).not.toContain('destination.example')
})

it('exposes the organization routes through the real Eden client runtime contract', async () => {
  const requests: Request[] = []
  const client = createApiClient('https://management.example', {
    token: 'runtime-token',
    fetch: async (input, init) => {
      requests.push(new Request(input as RequestInfo, init))
      return Response.json({ ids: [], total: 0, page: 1, pageSize: 50, instructions: [] })
    },
  })
  const result = await client.organizations({ organizationId: 'org-id' }).links.get({
    query: { search: 'hello world', status: 'active', page: 2 },
  })
  expect(result.error).toBeNull()
  expect(result.data).toMatchObject({ ids: [], page: 1 })
  expect(requests).toHaveLength(1)
  expect(requests[0].method).toBe('GET')
  expect(new URL(requests[0].url).pathname).toBe('/api/organizations/org-id/links')
  expect(new URL(requests[0].url).searchParams.get('search')).toBe('hello world')
  expect(requests[0].headers.get('authorization')).toBe('Bearer runtime-token')
})
