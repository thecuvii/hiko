import crypto from 'node:crypto'
import { expect, test as base } from '@playwright/test'
import type { BrowserContext, Page } from '@playwright/test'
import { startWorkerServer } from './worker-server'
import type { WorkerServer } from './worker-server'

export type SignedInSession = {
  email: string
  organizationId: string
  user: {
    id: string
    name: string
    email: string
  }
}

type WorkerFixtures = {
  workerServer: WorkerServer
}

type TestFixtures = {
  signInNewUser: (context: BrowserContext, options?: { email?: string }) => Promise<SignedInSession>
  createAnonContext: () => Promise<{ context: BrowserContext; close: () => Promise<void> }>
}

// Local development intentionally returns 404 for unconfigured favicon hosts so tests never hit third parties.
const LOCAL_FAVICON_PATH = /^\/api\/organizations\/[^/]+\/favicons\//

function isExpectedLocalFavicon404(origin: string, url: string, text: string): boolean {
  if (!url || !/\b404\b/.test(text)) return false
  try {
    const parsed = new URL(url)
    return parsed.origin === origin && LOCAL_FAVICON_PATH.test(parsed.pathname)
  } catch {
    return false
  }
}

function attachPageGuard(page: Page, origin: string, errors: string[]): void {
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const url = message.location().url
    const text = message.text()
    if (isExpectedLocalFavicon404(origin, url, text)) return
    errors.push(`console.error: ${text}${url ? ` (${url})` : ''}`)
  })
}

function guardContextPages(context: BrowserContext, origin: string): string[] {
  const errors: string[] = []
  for (const existingPage of context.pages()) attachPageGuard(existingPage, origin, errors)
  context.on('page', (newPage) => attachPageGuard(newPage, origin, errors))
  return errors
}

let ipCounter = 0

export const test = base.extend<TestFixtures, WorkerFixtures>({
  workerServer: [
    async ({ browserName: _browserName }, provide) => {
      const server = await startWorkerServer()
      try {
        await provide(server)
      } finally {
        await server.dispose()
      }
    },
    { scope: 'worker' },
  ],

  baseURL: async ({ workerServer }, provide) => {
    await provide(workerServer.baseURL)
  },

  context: async ({ context, workerServer }, provide) => {
    const errors = guardContextPages(context, workerServer.baseURL)
    await provide(context)
    expect(errors, 'Unexpected page or console errors').toEqual([])
  },

  createAnonContext: async ({ browser, contextOptions, workerServer }, provide) => {
    const openContexts: Array<{ context: BrowserContext; errors: string[] }> = []
    await provide(async () => {
      const anonContext = await browser.newContext({
        ...contextOptions,
        baseURL: workerServer.baseURL,
      })
      const errors = guardContextPages(anonContext, workerServer.baseURL)
      const entry = { context: anonContext, errors }
      openContexts.push(entry)
      return {
        context: anonContext,
        async close() {
          const index = openContexts.indexOf(entry)
          if (index >= 0) openContexts.splice(index, 1)
          await anonContext.close()
          expect(errors, 'Unexpected page or console errors in anonymous context').toEqual([])
        },
      }
    })
    for (const entry of openContexts) {
      await entry.context.close()
      expect(entry.errors, 'Unexpected page or console errors in anonymous context').toEqual([])
    }
  },

  signInNewUser: async ({ workerServer }, provide, testInfo) => {
    await provide(async (context, options) => {
      const email =
        options?.email ?? `e2e-w${testInfo.parallelIndex}-${crypto.randomUUID().slice(0, 8)}@example.com`
      ipCounter += 1
      const octet = ((testInfo.parallelIndex * 37 + ipCounter) % 250) + 1
      const clientIp = `203.0.113.${octet}`
      const headers = {
        origin: workerServer.baseURL,
        'cf-connecting-ip': clientIp,
      }

      const sendResponse = await context.request.post('/api/auth/email-otp/send-verification-otp', {
        headers,
        data: { email, type: 'sign-in' },
      })
      expect(sendResponse.ok(), `send-verification-otp failed with ${sendResponse.status()}`).toBe(true)

      const otp = await workerServer.readLatestOtp(email)
      const verifyResponse = await context.request.post('/api/auth/sign-in/email-otp', {
        headers,
        data: { email, otp },
      })
      expect(verifyResponse.ok(), `sign-in/email-otp failed with ${verifyResponse.status()}`).toBe(true)

      const sessionResponse = await context.request.get('/api/session')
      expect(sessionResponse.ok(), `/api/session failed with ${sessionResponse.status()}`).toBe(true)
      const payload = (await sessionResponse.json()) as {
        session: {
          organizationId: string
          user: { id: string; name: string; email: string }
        } | null
      }
      expect(payload.session, 'Expected active workspace session after OTP sign-in').not.toBeNull()
      return {
        email,
        organizationId: payload.session!.organizationId,
        user: payload.session!.user,
      }
    })
  },
})

export { expect }
