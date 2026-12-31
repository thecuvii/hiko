import crypto from 'node:crypto'
import { expect, test } from './fixtures/test'

test(
  'creates a link in the UI and serves a 302 redirect with forwarded query params',
  { tag: ['@smoke', '@links', '@short-host'] },
  async ({ context, page, signInNewUser, workerServer }) => {
    const session = await signInNewUser(context)
    const domain = await workerServer.seedActiveDomain(session.organizationId)
    const slug = `launch-${crypto.randomUUID().slice(0, 6)}`

    await page.goto(`/org/${session.organizationId}/links`)
    const newLinkButton = page.getByRole('button', { name: 'New link' }).first()
    await expect(newLinkButton).toBeEnabled()
    await newLinkButton.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: 'New link' })).toBeVisible()
    await dialog.getByRole('textbox', { name: 'Destination' }).fill('https://target.example/launch?ref=hero')
    await dialog.getByRole('textbox', { name: 'Short link' }).fill(slug)

    const createButton = dialog.getByRole('button', { name: /^Create/ }).first()
    await expect(createButton).toBeEnabled()
    await createButton.click()

    await expect(page).toHaveURL(new RegExp(`/org/${session.organizationId}/links/[^/]+$`))

    const redirectResponse = await context.request.get(`/${slug}?utm_source=e2e`, {
      headers: { host: domain.hostname },
      maxRedirects: 0,
    })
    expect(redirectResponse.status()).toBe(302)
    expect(redirectResponse.headers()['location']).toBe(
      'https://target.example/launch?ref=hero&utm_source=e2e',
    )
  },
)

test(
  'enforces password gate unlock and renders escaped social previews on short host',
  { tag: ['@links', '@short-host'] },
  async ({ context, signInNewUser, workerServer }) => {
    const session = await signInNewUser(context)
    const domain = await workerServer.seedActiveDomain(session.organizationId)
    const apiHeaders = { origin: workerServer.baseURL }

    const pwSlug = `secret-${crypto.randomUUID().slice(0, 6)}`
    const pwCreate = await context.request.post(`/api/organizations/${session.organizationId}/links`, {
      headers: apiHeaders,
      data: {
        domainId: domain.id,
        slug: pwSlug,
        destination: 'https://target.example/vault',
        password: 'correct-horse-99',
      },
    })
    expect(pwCreate.status()).toBe(201)

    const locked = await context.request.get(`/${pwSlug}`, {
      headers: { host: domain.hostname },
      maxRedirects: 0,
    })
    expect(locked.status()).toBe(401)
    const lockedHtml = await locked.text()
    expect(lockedHtml).toContain('Password required')
    expect(lockedHtml).not.toContain('https://target.example/vault')

    const wrongPassword = await context.request.post(`/${pwSlug}`, {
      headers: {
        host: domain.hostname,
        origin: `http://${domain.hostname}`,
        'content-type': 'application/x-www-form-urlencoded',
      },
      data: 'password=wrong-password',
      maxRedirects: 0,
    })
    expect(wrongPassword.status()).toBe(401)
    expect(wrongPassword.headers()['set-cookie']).toBeUndefined()
    expect(await wrongPassword.text()).toContain('Incorrect password. Try again.')

    const unlock = await context.request.post(`/${pwSlug}`, {
      headers: {
        host: domain.hostname,
        origin: `http://${domain.hostname}`,
        'content-type': 'application/x-www-form-urlencoded',
      },
      data: 'password=correct-horse-99',
      maxRedirects: 0,
    })
    expect(unlock.status()).toBe(303)
    const setCookie = unlock.headers()['set-cookie']
    expect(setCookie).toContain('hiko-link-')
    const unlockCookie = setCookie!.split(';')[0]

    const unlocked = await context.request.get(`/${pwSlug}`, {
      headers: {
        host: domain.hostname,
        cookie: unlockCookie,
      },
      maxRedirects: 0,
    })
    expect(unlocked.status()).toBe(302)
    expect(unlocked.headers()['location']).toBe('https://target.example/vault')

    const previewSlug = `social-${crypto.randomUUID().slice(0, 6)}`
    const previewCreate = await context.request.post(`/api/organizations/${session.organizationId}/links`, {
      headers: apiHeaders,
      data: {
        domainId: domain.id,
        slug: previewSlug,
        destination: 'https://target.example/private-landing',
        preview: {
          title: 'Launch <Alpha> & "Beta"',
          description: 'Public card <summary> & details',
          image: null,
        },
      },
    })
    expect(previewCreate.status()).toBe(201)

    const botResponse = await context.request.get(`/${previewSlug}`, {
      headers: {
        host: domain.hostname,
        'user-agent': 'Twitterbot/1.0',
      },
      maxRedirects: 0,
    })
    expect(botResponse.status()).toBe(200)
    expect(botResponse.headers()['content-type']).toContain('text/html')
    const botHtml = await botResponse.text()
    expect(botHtml).toContain('og:title')
    expect(botHtml).toContain('Launch &lt;Alpha&gt; &amp; &quot;Beta&quot;')
    expect(botHtml).not.toContain('<Alpha>')
    expect(botHtml).not.toContain('https://target.example/private-landing')

    const humanResponse = await context.request.get(`/${previewSlug}`, {
      headers: {
        host: domain.hostname,
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      maxRedirects: 0,
    })
    expect(humanResponse.status()).toBe(302)
    expect(humanResponse.headers()['location']).toBe('https://target.example/private-landing')
  },
)
