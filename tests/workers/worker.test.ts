import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { expect, it, vi } from 'vitest'
import { handleRequest } from '@/server/request.server'

// Framework rendering is covered by the browser suite; keep dispatch tests in workerd.
vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

const fetchWorker = async (path: string, init?: RequestInit, host = env.APP_URL) => {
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

it('never exposes management/auth/API routes on another hostname', async () => {
  for (const path of [
    '/login',
    '/health',
    '/api/auth/get-session',
    '/api/organizations/a/links',
    '/assets/app.js',
  ]) {
    const response = await fetchWorker(path, undefined, 'https://unknown.example.com')
    expect(response.status).toBe(404)
  }
  expect((await fetchWorker('/health')).status).toBe(200)
})
