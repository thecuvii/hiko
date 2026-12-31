import { afterEach, describe, expect, it, vi } from 'vitest'
import { Effect } from 'effect'
import { domainProviderCloudflare } from '@/modules/domains/domain-provider.cf.server'
import { DomainProvider } from '@/modules/domains/domain-provider.server'
import type { Domain } from '@/modules/domains/domain.repository.server'
import { Mailer, mailerLayer } from '@/modules/notifications/mail.service.server'
import { createDb } from '@/server/db.server'

const baseEnv = {
  DB: {} as D1Database,
  APP_URL: 'http://localhost:3000',
  ENVIRONMENT: 'development',
  MAIL_PROVIDER: 'local',
  MAIL_FROM: 'hiko@example.com',
  BETTER_AUTH_SECRET: 'test-only-auth-secret-never-use-in-production',
  VISITOR_HASH_SECRET: 'test-only-visitor-secret',
  ADMIN_EMAILS: '',
  CF_ACCOUNT_ID: '',
  CF_API_TOKEN: '',
  CF_ANALYTICS_TOKEN: '',
  CF_SAAS_ZONE_ID: '',
  CF_CNAME_TARGET: '',
  CF_WORKER_NAME: 'hiko',
  ANALYTICS_DATASET: 'hiko_clicks',
  RESEND_API_KEY: '',
} as unknown as Cloudflare.Env

afterEach(() => vi.unstubAllGlobals())
const record: Domain = {
  id: 'domain',
  organizationId: 'org',
  hostname: 'go.example.com',
  basePath: '',
  provider: 'cloudflare-saas',
  zoneId: null,
  providerId: null,
  ownershipToken: 'proof-token',
  ownershipVerified: false,
  dnsStatus: 'pending',
  tlsStatus: 'pending',
  providerStatus: 'pending',
  validationRecords: [],
  enabled: true,
  isDefault: false,
  fallbackUrl: null,
  alert: null,
  lastError: null,
  nextCheckAt: 0,
  lastCheckedAt: null,
  createdAt: 0,
}
const bindings = () => ({
  ...baseEnv,
  CF_API_TOKEN: 'test-token',
  CF_ACCOUNT_ID: 'test-account',
  CF_SAAS_ZONE_ID: 'test-zone',
  CF_CNAME_TARGET: 'customers.example.com',
})
const inspect = (input: Domain) =>
  Effect.runPromise(
    Effect.flatMap(DomainProvider, (provider) => provider.inspect(input)).pipe(
      Effect.provide(domainProviderCloudflare(bindings())),
    ),
  )

describe('Domain and mail providers with local HTTP mocks', () => {
  it('does not provision an external hostname until its application ownership TXT matches', async () => {
    const fetchMock = vi.fn(async () => Response.json({ Answer: [{ type: 16, data: '"wrong-token"' }] }))
    vi.stubGlobal('fetch', fetchMock)
    const state = await inspect(record)
    expect(state.ownershipVerified).toBe(false)
    expect(state.providerId).toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('provisions a Worker domain with the exact account endpoint, credentials and binding payload', async () => {
    const input: Domain = {
      ...record,
      provider: 'cloudflare-worker',
      ownershipVerified: true,
      zoneId: 'worker-zone',
    }
    const requests: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      requests.push({ url, init })
      if (
        url ===
          'https://api.cloudflare.com/client/v4/accounts/test-account/workers/domains?hostname=go.example.com' &&
        !init?.method
      )
        return Response.json({ success: true, result: [] })
      if (
        url === 'https://api.cloudflare.com/client/v4/accounts/test-account/workers/domains' &&
        init?.method === 'PUT'
      )
        return Response.json({
          success: true,
          result: {
            id: 'worker-domain',
            service: baseEnv.CF_WORKER_NAME,
            environment: 'production',
            status: 'pending',
          },
        })
      throw new Error(`Unexpected request: ${init?.method ?? 'GET'} ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(inspect(input)).resolves.toMatchObject({ providerId: 'worker-domain' })
    expect(requests).toHaveLength(2)
    for (const request of requests)
      expect(request.init?.headers).toEqual({
        Authorization: 'Bearer test-token',
        'Content-Type': 'application/json',
      })
    expect(requests[1]?.init?.body).toBe(
      JSON.stringify({
        hostname: 'go.example.com',
        service: baseEnv.CF_WORKER_NAME,
        environment: 'production',
        zone_id: 'worker-zone',
      }),
    )
  })

  it('provisions a SaaS hostname with the exact zone endpoint, credentials and TXT validation payload', async () => {
    const requests: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      requests.push({ url, init })
      if (
        url ===
          'https://api.cloudflare.com/client/v4/zones/test-zone/custom_hostnames?hostname=go.example.com' &&
        !init?.method
      )
        return Response.json({ success: true, result: [] })
      if (
        url === 'https://api.cloudflare.com/client/v4/zones/test-zone/custom_hostnames' &&
        init?.method === 'POST'
      )
        return Response.json({ success: true, result: { id: 'saas-hostname', status: 'pending' } })
      if (url === 'https://cloudflare-dns.com/dns-query?name=go.example.com&type=CNAME' && !init?.method)
        return Response.json({ Answer: [] })
      throw new Error(`Unexpected request: ${init?.method ?? 'GET'} ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(inspect({ ...record, ownershipVerified: true })).resolves.toMatchObject({
      providerId: 'saas-hostname',
    })
    expect(requests).toHaveLength(3)
    for (const request of requests.slice(0, 2))
      expect(request.init?.headers).toEqual({
        Authorization: 'Bearer test-token',
        'Content-Type': 'application/json',
      })
    expect(requests[1]?.init?.body).toBe(
      JSON.stringify({ hostname: 'go.example.com', ssl: { method: 'txt', type: 'dv' } }),
    )
  })

  it('removes only the addressed owned Worker domain with authenticated GET and DELETE requests', async () => {
    const requests: Array<{ url: string; init?: RequestInit }> = []
    const resource =
      'https://api.cloudflare.com/client/v4/accounts/test-account/workers/domains/worker-domain'
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      requests.push({ url, init })
      if (url !== resource) throw new Error(`Unexpected request: ${init?.method ?? 'GET'} ${url}`)
      if (!init?.method)
        return Response.json({
          success: true,
          result: { id: 'worker-domain', service: baseEnv.CF_WORKER_NAME, environment: 'production' },
        })
      if (init.method === 'DELETE') return Response.json({ success: true, result: null })
      throw new Error(`Unexpected request: ${init.method} ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      Effect.runPromise(
        Effect.flatMap(DomainProvider, (provider) =>
          provider.remove({ ...record, provider: 'cloudflare-worker', providerId: 'worker-domain' }),
        ).pipe(Effect.provide(domainProviderCloudflare(bindings()))),
      ),
    ).resolves.toBeUndefined()
    expect(requests.map(({ url, init }) => [init?.method ?? 'GET', url])).toEqual([
      ['GET', resource],
      ['DELETE', resource],
    ])
    for (const request of requests)
      expect(request.init?.headers).toEqual({
        Authorization: 'Bearer test-token',
        'Content-Type': 'application/json',
      })
  })

  it.each([
    ['HTTP 403', () => Response.json({ success: true, result: [] }, { status: 403 }), 'failed (403)'],
    ['a success:false envelope', () => Response.json({ success: false, result: [] }), 'failed (200)'],
    ['a malformed envelope', () => Response.json({ result: [] }), 'The operation could not be completed.'],
  ])(
    'rejects %s from Cloudflare without attempting a provisioning write',
    async (_case, response, message) => {
      const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
        expect(url).toBe(
          'https://api.cloudflare.com/client/v4/accounts/test-account/workers/domains?hostname=go.example.com',
        )
        expect(init?.method).toBeUndefined()
        return response()
      })
      vi.stubGlobal('fetch', fetchMock)

      await expect(
        inspect({ ...record, provider: 'cloudflare-worker', ownershipVerified: true }),
      ).rejects.toThrow(message)
      expect(fetchMock).toHaveBeenCalledTimes(1)
    },
  )

  it('keeps ownership, provider and certificate statuses separate and exposes certificate DNS records', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('dns-query')) return Response.json({ Answer: [{ type: 16, data: '"proof-token"' }] })
      if (init?.method === 'POST')
        return Response.json({
          success: true,
          result: {
            id: 'remote',
            status: 'pending',
            ssl: {
              status: 'pending_validation',
              validation_records: [
                { txt_name: '_acme-challenge.go.example.com', txt_value: 'certificate-proof' },
              ],
            },
          },
        })
      return Response.json({ success: true, result: [] })
    })
    vi.stubGlobal('fetch', fetchMock)
    const state = await inspect(record)
    expect(state).toMatchObject({
      ownershipVerified: true,
      providerId: 'remote',
      dnsStatus: 'pending',
      tlsStatus: 'pending_validation',
      providerStatus: 'pending',
    })
    expect(state.validationRecords).toContainEqual({
      type: 'TXT',
      name: '_acme-challenge.go.example.com',
      value: 'certificate-proof',
    })
  })

  it('recovers an existing SaaS hostname without issuing another create, then verifies routing over HTTPS', async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.startsWith('https://go.example.com')
        ? new Response('proof-token')
        : Response.json({
            success: true,
            result: [
              { id: 'existing', hostname: record.hostname, status: 'active', ssl: { status: 'active' } },
            ],
          }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const state = await inspect({ ...record, ownershipVerified: true })
    expect(state).toMatchObject({ providerId: 'existing', dnsStatus: 'active', tlsStatus: 'active' })
    // Hostname lookup, CNAME lookup and the HTTPS challenge.
    expect(fetchMock.mock.calls).toHaveLength(3)
  })

  it('marks the CNAME before HTTPS works, and counts an issued certificate only once HTTPS reaches Hiko', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.includes('dns-query'))
          return Response.json({ Answer: [{ type: 5, data: 'Customers.example.com.' }] })
        if (url.startsWith('https://go.example.com')) throw new Error('certificate not yet served')
        return Response.json({
          success: true,
          result: [
            { id: 'existing', hostname: record.hostname, status: 'active', ssl: { status: 'active' } },
          ],
        })
      }),
    )
    expect(await inspect({ ...record, ownershipVerified: true })).toMatchObject({
      dnsStatus: 'active',
      tlsStatus: 'pending',
    })
  })

  it('refuses to replace or remove a custom domain bound to another Worker', async () => {
    const remote = {
      id: 'existing',
      hostname: record.hostname,
      service: 'other-app',
      environment: 'production',
    }
    const fetchMock = vi.fn(async (url: string) =>
      Response.json({ success: true, result: url.includes('?hostname=') ? [remote] : remote }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const input: Domain = { ...record, provider: 'cloudflare-worker', ownershipVerified: true }
    await expect(inspect(input)).rejects.toThrow('another Worker')
    await expect(
      Effect.runPromise(
        Effect.flatMap(DomainProvider, (provider) =>
          provider.remove({ ...input, providerId: 'existing' }),
        ).pipe(Effect.provide(domainProviderCloudflare(bindings()))),
      ),
    ).rejects.toThrow('another Worker')
    expect(fetchMock).not.toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ method: 'PUT' }))
    expect(fetchMock).not.toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ method: 'DELETE' }),
    )
  })

  it('recovers the current Worker binding and bounds the HTTPS challenge response', async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.startsWith('https://go.example.com')
        ? new Response(' '.repeat(257) + record.ownershipToken)
        : Response.json({
            success: true,
            result: [
              {
                id: 'existing',
                hostname: record.hostname,
                service: baseEnv.CF_WORKER_NAME,
                environment: 'production',
              },
            ],
          }),
    )
    vi.stubGlobal('fetch', fetchMock)
    expect(
      await inspect({ ...record, provider: 'cloudflare-worker', ownershipVerified: true }),
    ).toMatchObject({
      providerId: 'existing',
      dnsStatus: 'pending',
      tlsStatus: 'pending',
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('recovers and deletes an interrupted SaaS provision only after ownership verification', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('dns-query')) return Response.json({ Answer: [{ type: 16, data: '"proof-token"' }] })
      if (init?.method === 'DELETE') return Response.json({ success: true, result: null })
      return Response.json({ success: true, result: [{ id: 'existing', hostname: record.hostname }] })
    })
    vi.stubGlobal('fetch', fetchMock)
    await Effect.runPromise(
      Effect.flatMap(DomainProvider, (provider) => provider.remove(record)).pipe(
        Effect.provide(domainProviderCloudflare(bindings())),
      ),
    )
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/custom_hostnames/existing'),
      expect.objectContaining({ method: 'DELETE' }),
    )
  })

  it('offers external DNS only when SaaS is configured and cleans unprovisioned claims without API calls', async () => {
    const fetchMock = vi.fn(async () => Response.json({ success: true, result: [] }))
    vi.stubGlobal('fetch', fetchMock)
    const unconfigured = domainProviderCloudflare({ ...bindings(), CF_SAAS_ZONE_ID: '', CF_CNAME_TARGET: '' })
    const provider = await Effect.runPromise(Effect.provide(DomainProvider, unconfigured))
    expect(provider.available).not.toContain('cloudflare-saas')
    await Effect.runPromise(provider.remove(record))
    await expect(Effect.runPromise(provider.remove({ ...record, providerId: 'remote' }))).rejects.toThrow(
      'SaaS zone',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('keeps a serving domain active when one HTTPS probe fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.startsWith('https://go.example.com')
          ? new Response('unreachable', { status: 522 })
          : Response.json({
              success: true,
              result: { id: 'remote', status: 'active', ssl: { status: 'active' } },
            }),
      ),
    )
    expect(
      await inspect({
        ...record,
        ownershipVerified: true,
        providerId: 'remote',
        dnsStatus: 'active',
        tlsStatus: 'active',
        providerStatus: 'active',
      }),
    ).toMatchObject({ dnsStatus: 'active', tlsStatus: 'active', lastError: 'HTTPS_UNREACHABLE' })
  })

  it('retries Cloudflare rate limits, outages and network failures, but not other answers', async () => {
    const zone = Response.json({ success: true, result: [{ id: 'zone', name: 'example.com' }] })
    const fetchMock = vi
      .fn<(url: string) => Promise<Response>>()
      .mockResolvedValueOnce(new Response('busy', { status: 429 }))
      .mockRejectedValueOnce(new TypeError('Network connection lost.'))
      .mockResolvedValueOnce(zone)
    vi.stubGlobal('fetch', fetchMock)
    const findZone = (hostname: string) =>
      Effect.runPromise(
        Effect.flatMap(DomainProvider, (provider) => provider.findZone(hostname)).pipe(
          Effect.provide(domainProviderCloudflare(bindings())),
        ),
      )
    expect(await findZone('example.com')).toBe('zone')
    expect(fetchMock).toHaveBeenCalledTimes(3)

    fetchMock.mockReset()
    fetchMock.mockImplementation(async () => new Response('down', { status: 502 }))
    await expect(findZone('example.com')).rejects.toThrow('temporarily unavailable')
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('finds the most specific account zone covering a hostname, and reports when none does', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      const name = new URL(url).searchParams.get('name')
      return Response.json({
        success: true,
        result: name === 'example.co.uk' ? [{ id: 'zone-uk', name: 'example.co.uk' }] : [],
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    const findZone = (hostname: string) =>
      Effect.runPromise(
        Effect.flatMap(DomainProvider, (provider) => provider.findZone(hostname)).pipe(
          Effect.provide(domainProviderCloudflare(bindings())),
        ),
      )
    expect(await findZone('go.links.example.co.uk')).toBe('zone-uk')
    expect(fetchMock.mock.calls.map(([url]) => new URL(url).searchParams.get('name'))).toEqual([
      'go.links.example.co.uk',
      'links.example.co.uk',
      'example.co.uk',
    ])
    // Lookups stop at the registrable domain and never query the public suffix.
    fetchMock.mockClear()
    await expect(findZone('go.other.co.uk')).rejects.toThrow('No zone in this Cloudflare account')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('re-provisions a Worker binding deleted outside Hiko', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/workers/domains/gone')) return new Response(null, { status: 404 })
      if (url.startsWith('https://go.example.com')) return new Response('proof-token')
      if (init?.method === 'PUT')
        return Response.json({
          success: true,
          result: { id: 'recreated', service: baseEnv.CF_WORKER_NAME, environment: 'production' },
        })
      return Response.json({ success: true, result: [] })
    })
    vi.stubGlobal('fetch', fetchMock)
    expect(
      await inspect({
        ...record,
        provider: 'cloudflare-worker',
        ownershipVerified: true,
        providerId: 'gone',
      }),
    ).toMatchObject({ providerId: 'recreated', dnsStatus: 'active' })
  })

  it('treats already-deleted provider resources as a successful cleanup retry', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 404 })),
    )
    await expect(
      Effect.runPromise(
        Effect.flatMap(DomainProvider, (provider) => provider.remove({ ...record, providerId: 'gone' })).pipe(
          Effect.provide(domainProviderCloudflare(bindings())),
        ),
      ),
    ).resolves.toBeUndefined()
  })

  it('inspects a manual wildcard route without changing DNS, TLS, routes or fetching its own zone', async () => {
    const route = {
      ...record,
      provider: 'cloudflare-route' as const,
      hostname: 'example.com',
      basePath: '/go',
      zoneId: 'zone',
      ownershipVerified: true,
    }
    const fetchMock = vi.fn(async () =>
      Response.json({
        success: true,
        result: [
          { id: 'site', pattern: 'example.com/*', script: 'main-site' },
          { id: 'route', pattern: 'example.com/go/*', script: baseEnv.CF_WORKER_NAME },
        ],
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    expect(await inspect(route)).toMatchObject({
      providerId: 'route',
      providerStatus: 'active',
      dnsStatus: 'inherited',
      tlsStatus: 'inherited',
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.cloudflare.com/client/v4/zones/zone/workers/routes',
      expect.anything(),
    )
    await Effect.runPromise(
      Effect.flatMap(DomainProvider, (provider) => provider.remove(route)).pipe(
        Effect.provide(domainProviderCloudflare(bindings())),
      ),
    )
    expect(fetchMock).toHaveBeenCalledTimes(1)
    fetchMock.mockImplementation(async () => Response.json({ success: true, result: [] }))
    expect(await inspect(route)).toMatchObject({ providerId: null, providerStatus: 'pending' })
  })

  it('rejects manual routes shadowed by another Worker or a more specific route exclusion', async () => {
    const route = {
      ...record,
      provider: 'cloudflare-route' as const,
      hostname: 'example.com',
      basePath: '/go',
      zoneId: 'zone',
      ownershipVerified: true,
    }
    for (const result of [
      [{ id: 'wrong', pattern: 'example.com/go/*', script: 'other-worker' }],
      [
        { id: 'ours', pattern: 'example.com/go/*', script: baseEnv.CF_WORKER_NAME },
        { id: 'excluded', pattern: 'https://example.com/go/private/*' },
      ],
    ]) {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => Response.json({ success: true, result })),
      )
      await expect(inspect(route)).rejects.toThrow('route overrides')
    }
  })

  it('refuses development mail capture in production', async () => {
    await expect(
      Effect.runPromise(
        Effect.flatMap(Mailer, (mail) =>
          mail.send({ to: 'user@example.com', subject: 'test', text: 'code' }),
        ).pipe(Effect.provide(mailerLayer({ ...baseEnv, ENVIRONMENT: 'production' }, createDb(baseEnv.DB)))),
      ),
    ).rejects.toThrow('not configured')
  })

  it('sends Resend payloads and propagates delivery failures instead of reporting success', async () => {
    const fetchMock = vi.fn(async () => Response.json({ id: 'sent' }))
    vi.stubGlobal('fetch', fetchMock)
    const layer = mailerLayer(
      { ...baseEnv, MAIL_PROVIDER: 'resend', RESEND_API_KEY: 'test-key' },
      createDb(baseEnv.DB),
    )
    const send = () =>
      Effect.runPromise(
        Effect.flatMap(Mailer, (mail) =>
          mail.send({ to: 'user@example.com', subject: 'test', text: 'body' }),
        ).pipe(Effect.provide(layer)),
      )
    await send()
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.resend.com/emails',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          to: 'user@example.com',
          subject: 'test',
          text: 'body',
          from: baseEnv.MAIL_FROM,
        }),
      }),
    )
    fetchMock.mockImplementation(async () => new Response(null, { status: 503 }))
    await expect(send()).rejects.toThrow('Email delivery failed')
  })
})
