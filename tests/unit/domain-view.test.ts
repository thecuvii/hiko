import { describe, expect, it } from 'vitest'
import { domainView } from '@/modules/domains/domain-view'
import type { Domain } from '@/modules/domains/domain.repository.server'

const base: Domain = {
  id: 'd1',
  organizationId: 'o1',
  hostname: 'go.example.com',
  basePath: '',
  provider: 'cloudflare-saas',
  zoneId: null,
  providerId: null,
  ownershipToken: 'token',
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
const config = { cnameTarget: 'cname.hiko.example', workerName: 'hiko' }
const view = (patch: Partial<Domain>) => domainView({ ...base, ...patch }, 3, config)
const serving = {
  ownershipVerified: true,
  providerStatus: 'active',
  dnsStatus: 'active',
  tlsStatus: 'active',
}

describe('domainView', () => {
  it('walks a CNAME domain through its setup steps', () => {
    const fresh = view({})
    expect(fresh.state).toBe('setup')
    expect(fresh.steps.map((step) => step.done)).toEqual([false, false, false])
    expect(fresh.steps[0].records[0]).toEqual({
      type: 'TXT',
      name: '_hiko-verify.go.example.com',
      value: 'token',
      done: false,
    })
    expect(fresh.steps[1].records[0].value).toBe('cname.hiko.example')
    expect(view({ ownershipVerified: true }).steps.map((step) => step.done)).toEqual([true, false, false])
  })
  it('keeps serving through a failed check and marks it for attention', () => {
    expect(view(serving)).toMatchObject({ state: 'active', serving: true, linkCount: 3 })
    expect(view({ ...serving, lastError: 'UNAVAILABLE' })).toMatchObject({
      state: 'attention',
      serving: true,
      issue: { fixedBy: 'instance' },
    })
  })
  it('reports paused, deleting and conclusive provider failures', () => {
    expect(view({ ...serving, enabled: false })).toMatchObject({ state: 'paused', serving: false })
    expect(view({ providerStatus: 'deleting' }).state).toBe('deleting')
    expect(view({ ownershipVerified: true, providerStatus: 'error' }).state).toBe('attention')
  })
  it('assigns each issue to whoever can fix it', () => {
    // DNS problems belong to the organization only when it points its own DNS at Hiko.
    expect(view({ ...serving, lastError: 'HTTPS_UNREACHABLE' }).issue?.fixedBy).toBe('organization')
    expect(
      view({ ...serving, provider: 'cloudflare-worker', lastError: 'HTTPS_UNREACHABLE' }).issue?.fixedBy,
    ).toBe('instance')
    expect(view({ ...serving, lastError: 'ROUTE_CONFLICT' }).issue).toMatchObject({
      cause: 'Another Worker route overrides this path.',
      fixedBy: 'instance',
    })
    expect(view({ ...serving, lastError: 'SOMETHING_NEW' }).issue).toMatchObject({
      cause: 'The last check failed (SOMETHING_NEW).',
      fixedBy: 'instance',
    })
  })
  it('shows a path route as a single install step', () => {
    const route = view({ provider: 'cloudflare-route', basePath: '/go', ownershipVerified: true })
    expect(route.method).toBe('route')
    expect(route.steps).toHaveLength(1)
    expect(route.steps[0].records[0]).toMatchObject({
      type: 'Route',
      name: 'go.example.com/go/*',
      value: 'hiko',
    })
  })
})
