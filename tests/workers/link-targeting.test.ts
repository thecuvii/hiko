import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { Effect } from 'effect'
import { expect, it, vi } from 'vitest'
import { Actor } from '@/modules/auth/actor.server'
import { user } from '@/modules/auth/auth.table'
import { domain } from '@/modules/domains/domain.table'
import { countryCodes } from '@/modules/links/country-codes'
import { saveLink } from '@/modules/links/save-link.server'
import { createDb } from '@/server/db.server'
import { handleRequest } from '@/server/request.server'
import { runEffect } from '@/server/run-effect.server'
import { serviceLayers, type Services } from '@/server/service-layers.server'
import type { AppError } from '@/server/app-error'
import { seedOrganization } from './seed-organization'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

async function setup() {
  const db = createDb(env.DB)
  const account = {
    id: 'target-owner',
    name: 'Target',
    email: 'target@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(account)
  const organizationId = await seedOrganization(db, account)
  const domainId = crypto.randomUUID()
  await db.insert(domain).values({
    id: domainId,
    organizationId,
    hostname: 'target.example.com',
    provider: 'cloudflare-worker',
    ownershipToken: 'proof',
    ownershipVerified: true,
    dnsStatus: 'active',
    tlsStatus: 'active',
    providerStatus: 'active',
    enabled: true,
    isDefault: true,
    nextCheckAt: Date.now(),
    createdAt: Date.now(),
  })
  const run = <A>(effect: Effect.Effect<A, AppError, Actor | Services>) =>
    runEffect(
      effect.pipe(
        Effect.provideService(Actor, {
          type: 'user',
          name: 'Tester',
          id: account.id,
          userId: account.id,
          organizationId,
          role: 'owner',
          scopes: null,
          instanceAdmin: false,
        }),
        Effect.provide(serviceLayers(env)),
      ),
    )
  return { domainId, run }
}

async function visit(userAgent: string, country: string, query = '') {
  const context = createExecutionContext()
  const request = new Request(`https://target.example.com/rule${query}`, {
    headers: { 'user-agent': userAgent, 'cf-ipcountry': country === 'DE' ? 'US' : 'DE' },
    cf: { country },
  } as RequestInit)
  const response = await handleRequest(request, env, context, async () => new Response('management'))
  await waitOnExecutionContext(context)
  return response
}

it('prioritizes device over country, recognizes tablets, trusts request.cf, and forwards repeated visitor query values', async () => {
  const { domainId, run } = await setup()
  await run(
    saveLink({
      domainId,
      slug: 'rule',
      destination: 'https://default.example/?fixed=default&keep=base',
      ios: 'https://ios.example/?fixed=ios',
      android: 'https://android.example/?fixed=android',
      geo: { DE: 'https://germany.example/?fixed=geo' },
    }),
  )
  const ipad =
    'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Version/17.4 Mobile/15E148 Safari/604.1'
  expect((await visit(ipad, 'DE', '?fixed=visitor&tag=a&tag=b')).headers.get('location')).toBe(
    'https://ios.example/?fixed=visitor&tag=a&tag=b',
  )
  const androidTablet =
    'Mozilla/5.0 (Linux; Android 14; Pixel Tablet) AppleWebKit/537.36 Chrome/124.0 Safari/537.36'
  expect((await visit(androidTablet, 'DE')).headers.get('location')).toBe(
    'https://android.example/?fixed=android',
  )
  expect((await visit('Mozilla/5.0 (X11; Linux x86_64)', 'DE')).headers.get('location')).toBe(
    'https://germany.example/?fixed=geo',
  )
  // The spoofed cf-ipcountry header says DE, but the trusted cf object says FR.
  expect((await visit('Mozilla/5.0 (X11; Linux x86_64)', 'FR')).headers.get('location')).toBe(
    'https://default.example/?fixed=default&keep=base',
  )
})

it('validates every target, accepts Kosovo and rejects lowercase, untargetable, prototype and oversized country maps at real write boundaries', async () => {
  const { domainId, run } = await setup()
  const base = { domainId, slug: 'invalid', destination: 'https://default.example' }
  for (const input of [
    { ...base, ios: 'javascript:alert(1)' },
    { ...base, android: 'https://user:pass@example.com' },
    { ...base, geo: { de: 'https://de.example' } },
    { ...base, geo: { AC: 'https://ac.example' } },
    { ...base, geo: { T1: 'https://tor.example' } },
    { ...base, geo: { XX: 'https://unknown.example' } },
    { ...base, geo: JSON.parse('{"__proto__":"https://evil.example"}') },
    {
      ...base,
      geo: Object.fromEntries(
        countryCodes.slice(0, 51).map((code) => [code, 'https://country.example/landing']),
      ),
    },
  ])
    await expect(run(saveLink(input))).rejects.toThrow()
  const fifty = Object.fromEntries(
    countryCodes.slice(0, 50).map((code) => [code, `https://${code.toLowerCase()}.example/landing`]),
  )
  expect((await run(saveLink({ ...base, slug: 'valid', geo: fifty }))).geo).toEqual(fifty)
  // Cloudflare reports Kosovo as XK although ISO 3166-1 has not assigned it.
  expect((await run(saveLink({ ...base, slug: 'kosovo', geo: { XK: 'https://xk.example/' } }))).geo).toEqual({
    XK: 'https://xk.example/',
  })
})
