import crypto from 'node:crypto'
import { expect, test } from './fixtures/test'

test(
  'unknown hosts never receive the management application',
  { tag: ['@smoke', '@short-host'] },
  async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    const assetUrl = await page.locator('script[src^="/assets/"]').first().getAttribute('src')
    expect(assetUrl).toBeTruthy()
    expect((await page.request.get(assetUrl!)).status()).toBe(200)

    for (const path of [assetUrl!, '/login', '/api/auth/get-session']) {
      const response = await page.request.get(path, {
        headers: { host: 'unknown.example.com' },
      })
      expect(response.status(), `Expected 404 on unknown host for ${path}`).toBe(404)
    }
  },
)

test(
  'signed-out deep links redirect to login and preserve destination',
  { tag: ['@smoke', '@auth'] },
  async ({ page }) => {
    const destination = '/org/example/settings/api-keys'
    await page.goto(destination)
    await expect(page).toHaveURL(
      (url) => url.pathname === '/login' && url.searchParams.get('redirect') === destination,
    )
    await expect(page.getByRole('heading', { name: 'Sign in to Hiko' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeVisible()
  },
)

test(
  'cold-start login stays within JS/CSS transfer budget with zero failed responses',
  { tag: ['@smoke', '@perf'] },
  async ({ context, page }, testInfo) => {
    const cdp = await context.newCDPSession(page)
    const requestTypes = new Map<string, string>()
    const failedResponses: Array<{ url: string; status: number }> = []
    const loadingFailures: Array<{ requestId: string; errorText: string }> = []
    let jsBytes = 0
    let cssBytes = 0

    try {
      await cdp.send('Network.enable')
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })

      cdp.on('Network.responseReceived', (event) => {
        requestTypes.set(event.requestId, event.type)
        if (event.response.status >= 400) {
          failedResponses.push({ url: event.response.url, status: event.response.status })
        }
      })
      cdp.on('Network.loadingFailed', (event) => {
        if (event.canceled) return
        loadingFailures.push({ requestId: event.requestId, errorText: event.errorText })
      })
      cdp.on('Network.loadingFinished', (event) => {
        const resourceType = requestTypes.get(event.requestId)
        if (resourceType === 'Script') jsBytes += event.encodedDataLength
        if (resourceType === 'Stylesheet') cssBytes += event.encodedDataLength
      })

      await page.goto('/login', { waitUntil: 'networkidle' })
      await expect(page.getByRole('heading', { name: 'Sign in to Hiko' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeEnabled()
    } finally {
      await cdp.detach()
    }

    testInfo.annotations.push({
      type: 'perf-budget',
      description: `JS=${jsBytes}B CSS=${cssBytes}B`,
    })

    expect(failedResponses, 'Unexpected HTTP >= 400 responses on /login').toEqual([])
    expect(loadingFailures, 'Unexpected network loading failures on /login').toEqual([])
    expect(jsBytes).toBeGreaterThan(0)
    expect(cssBytes).toBeGreaterThan(0)
    expect(jsBytes, `JS transfer (${jsBytes} B) exceeded 600 KB budget`).toBeLessThan(600 * 1024)
    expect(cssBytes, `CSS transfer (${cssBytes} B) exceeded 150 KB budget`).toBeLessThan(150 * 1024)
  },
)

test(
  'full UI Email OTP sign-in flow enters the isolated workspace',
  { tag: ['@smoke', '@auth'] },
  async ({ page, workerServer }, testInfo) => {
    const email = `e2e-ui-w${testInfo.parallelIndex}-${crypto.randomUUID().slice(0, 8)}@example.com`
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Sign in to Hiko' })).toBeVisible()

    await page.getByLabel('Email').fill(email)
    const continueButton = page.getByRole('button', { name: 'Continue', exact: true })
    await expect(continueButton).toBeEnabled()
    await continueButton.click()

    await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible()
    const otp = await workerServer.readLatestOtp(email)

    const codeInput = page.getByRole('textbox', { name: 'Verification code' })
    await expect(codeInput).toBeVisible()
    await codeInput.click()
    await codeInput.pressSequentially(otp)

    await expect(page).toHaveURL(/\/org\/[^/]+/)
  },
)
