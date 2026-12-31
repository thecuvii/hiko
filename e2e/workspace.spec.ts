import crypto from 'node:crypto'
import type { BrowserContext, Page } from '@playwright/test'
import { expect, test } from './fixtures/test'

async function watchSyncSocketHandshake(
  context: BrowserContext,
  page: Page,
  organizationId: string,
): Promise<{ ready: Promise<void>; detach: () => Promise<void> }> {
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  const expectedPath = `/api/organizations/${organizationId}/sync/socket`
  const syncRequestIds = new Set<string>()
  let resolveReady: (() => void) | null = null
  const ready = new Promise<void>((resolve) => {
    resolveReady = resolve
  })

  cdp.on('Network.webSocketCreated', (event) => {
    if (event.url.includes(expectedPath)) syncRequestIds.add(event.requestId)
  })
  cdp.on('Network.webSocketHandshakeResponseReceived', (event) => {
    if (syncRequestIds.has(event.requestId) && event.response.status === 101) {
      resolveReady?.()
      resolveReady = null
    }
  })

  return {
    ready,
    async detach() {
      await cdp.detach()
    },
  }
}

test(
  'manages API key lifecycle, verifies Bearer auth, and records audit entries',
  { tag: ['@workspace'] },
  async ({ context, page, playwright, signInNewUser, workerServer }) => {
    const session = await signInNewUser(context)
    const keyName = `E2E key ${crypto.randomUUID().slice(0, 6)}`

    await page.goto(`/org/${session.organizationId}/settings/api-keys`)
    await page.getByRole('button', { name: 'Create key' }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: 'Create key' })).toBeVisible()
    await dialog.getByLabel('Name').fill(keyName)
    await dialog.getByRole('button', { name: 'Create key' }).click()

    await expect(dialog.getByRole('heading', { name: 'Copy your key' })).toBeVisible()
    const token = (await dialog.locator('code').first().textContent())?.trim() ?? ''
    expect(token.length).toBeGreaterThan(20)
    await dialog.getByRole('button', { name: 'Done' }).click()

    const bearerClient = await playwright.request.newContext({
      baseURL: workerServer.baseURL,
      extraHTTPHeaders: { authorization: `Bearer ${token}` },
    })
    try {
      const authorizedResponse = await bearerClient.get(`/api/organizations/${session.organizationId}/links`)
      expect(authorizedResponse.status()).toBe(200)

      await page.getByRole('button', { name: `More actions for ${keyName}` }).click()
      await page.getByRole('menuitem', { name: 'Revoke' }).click()
      const revokeDialog = page.getByRole('dialog')
      await expect(revokeDialog.getByRole('heading', { name: `Revoke ${keyName}` })).toBeVisible()
      await revokeDialog.getByRole('button', { name: 'Revoke key' }).click()

      await expect(page.getByText('Revoked', { exact: true })).toBeVisible()

      const revokedResponse = await bearerClient.get(`/api/organizations/${session.organizationId}/links`)
      expect(revokedResponse.status()).toBe(401)
    } finally {
      await bearerClient.dispose()
    }

    await page.goto(`/org/${session.organizationId}/settings/audit`)
    await expect(page.getByRole('heading', { name: 'Audit log' })).toBeVisible()
    const activityList = page.getByRole('list', { name: 'Activity' })
    await expect(activityList).toBeVisible()
    await expect(activityList.getByText(keyName).first()).toBeVisible()
  },
)

test(
  'broadcasts link updates live across two open browser tabs via Durable Object sync',
  { tag: ['@sync'] },
  async ({ context, page, signInNewUser, workerServer }) => {
    const session = await signInNewUser(context)
    const domain = await workerServer.seedActiveDomain(session.organizationId)
    const initialSlug = `sync-a-${crypto.randomUUID().slice(0, 6)}`
    const updatedSlug = `sync-b-${crypto.randomUUID().slice(0, 6)}`

    const createResponse = await context.request.post(`/api/organizations/${session.organizationId}/links`, {
      headers: { origin: workerServer.baseURL },
      data: {
        domainId: domain.id,
        slug: initialSlug,
        destination: 'https://target.example/live-sync-v1',
        title: 'Live Sync Link',
      },
    })
    expect(createResponse.status()).toBe(201)
    const created = (await createResponse.json()) as { item: { id: string; version: number } }

    const tab2 = await context.newPage()
    const socket1 = await watchSyncSocketHandshake(context, page, session.organizationId)
    const socket2 = await watchSyncSocketHandshake(context, tab2, session.organizationId)

    try {
      await Promise.all([
        page.goto(`/org/${session.organizationId}/links`),
        tab2.goto(`/org/${session.organizationId}/links`),
      ])
      await Promise.all([
        socket1.ready,
        socket2.ready,
        expect(page.getByText(`/${initialSlug}`).first()).toBeVisible(),
        expect(tab2.getByText(`/${initialSlug}`).first()).toBeVisible(),
      ])

      const updateResponse = await context.request.put(
        `/api/organizations/${session.organizationId}/links/${created.item.id}`,
        {
          headers: { origin: workerServer.baseURL },
          data: {
            version: created.item.version,
            input: {
              domainId: domain.id,
              slug: updatedSlug,
              destination: 'https://target.example/live-sync-v2',
              title: 'Live Sync Link',
            },
          },
        },
      )
      expect(updateResponse.status()).toBe(200)

      await Promise.all([
        expect(page.getByText(`/${updatedSlug}`).first()).toBeVisible(),
        expect(tab2.getByText(`/${updatedSlug}`).first()).toBeVisible(),
      ])
    } finally {
      await Promise.all([socket1.detach().catch(() => {}), socket2.detach().catch(() => {})])
      await tab2.close()
    }
  },
)

test(
  'renders a shared analytics report cleanly in a signed-out browser context',
  { tag: ['@workspace', '@analytics'] },
  async ({ context, createAnonContext, page, signInNewUser, workerServer }) => {
    const session = await signInNewUser(context)

    await page.goto(`/org/${session.organizationId}/analytics`)
    await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible()

    const createShare = await context.request.post(
      `/api/organizations/${session.organizationId}/analytics/shares`,
      {
        headers: { origin: workerServer.baseURL },
        data: {
          filter: { range: '7d', tz: 'UTC' },
          expiresAt: Date.now() + 7 * 86_400_000,
        },
      },
    )
    expect(createShare.ok(), `create analytics share failed with ${createShare.status()}`).toBe(true)

    const listShares = await context.request.get(
      `/api/organizations/${session.organizationId}/analytics/shares`,
    )
    expect(listShares.ok()).toBe(true)
    const shares = (await listShares.json()) as Array<{ id: string; url: string | null; status: string }>
    const shareUrl = shares.find((item) => item.status === 'active' && item.url)?.url
    expect(shareUrl).toBeTruthy()
    expect(shareUrl).toContain('/share/analytics#')

    const anon = await createAnonContext()
    try {
      const anonPage = await anon.context.newPage()
      await anonPage.goto(shareUrl!)
      await expect(anonPage.getByText('Hiko · Shared report')).toBeVisible()
      await expect(anonPage.getByText('Read only', { exact: true })).toBeVisible()
      await expect(anonPage.getByRole('region', { name: 'Clicks over time' })).toBeVisible()
    } finally {
      await anon.close()
    }
  },
)
