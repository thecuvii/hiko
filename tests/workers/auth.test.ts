import { env } from 'cloudflare:workers'
import { expect, it } from 'vitest'
import { createAuth } from '@/modules/auth/auth.server'
import { createDb } from '@/server/db.server'
import { localMail } from '@/modules/notifications/mail.table'
import { user, verification } from '@/modules/auth/auth.table'
import { audit } from '@/modules/audit/audit.table'
import { and, eq } from 'drizzle-orm'
import { rateLimit } from '@/modules/auth/auth.table'

it.each(['http://localhost:3000', 'https://localhost:3000'])(
  'keeps the Hiko session readable alongside another app cookie at %s',
  async (appUrl) => {
    const auth = createAuth({ ...env, APP_URL: appUrl })
    const email = 'cookie-isolation@example.com'
    const post = (path: string, body: object) =>
      auth.handler(
        new Request(`${appUrl}/api/auth${path}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: appUrl },
          body: JSON.stringify(body),
        }),
      )
    const sent = await post('/email-otp/send-verification-otp', { email, type: 'sign-in' })
    expect(sent.status).toBe(200)
    const [mail] = await createDb(env.DB).select().from(localMail)
    const otp = mail.body.match(/\b\d{6}\b/)![0]
    const signedIn = await post('/sign-in/email-otp', { email, otp })
    expect(signedIn.status).toBe(200)
    const sessionCookie = signedIn.headers
      .getSetCookie()
      .map((value) => value.split(';')[0])
      .join('; ')
    // A parent-domain cookie is sent before the newer host-only cookie in Chrome.
    const prefix = appUrl.startsWith('https:') ? '__Secure-' : ''
    const otherAppCookie = `${prefix}better-auth.session_token=unrelated-app-session`
    for (const cookie of [`${otherAppCookie}; ${sessionCookie}`, `${sessionCookie}; ${otherAppCookie}`]) {
      const session = await auth.handler(
        new Request(`${appUrl}/api/auth/get-session`, { headers: { Cookie: cookie } }),
      )
      expect(session.status).toBe(200)
      expect(await session.json()).toMatchObject({ user: { email, emailVerified: true } })
    }
  },
)

it('expires sign-in codes after five minutes and consumes the five-attempt allowance', async () => {
  const db = createDb(env.DB)
  const auth = createAuth(env)
  const post = (path: string, body: object) =>
    auth.handler(
      new Request(`${env.APP_URL}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: env.APP_URL },
        body: JSON.stringify(body),
      }),
    )
  const send = async (email: string) => {
    expect((await post('/email-otp/send-verification-otp', { email, type: 'sign-in' })).status).toBe(200)
    const [mail] = await db.select().from(localMail).where(eq(localMail.recipient, email))
    return mail.body.match(/\b\d{6}\b/)![0]
  }
  const email = 'attempts@example.com'
  const otp = await send(email)
  const wrong = otp === '000000' ? '111111' : '000000'
  for (let attempt = 0; attempt < 5; attempt++)
    expect((await post('/sign-in/email-otp', { email, otp: wrong })).status).toBe(400)
  const exhausted = await post('/sign-in/email-otp', { email, otp })
  expect(exhausted.status).toBe(403)
  expect(await exhausted.text()).toContain('TOO_MANY_ATTEMPTS')
  expect(await db.select().from(verification)).toHaveLength(0)

  const expiredEmail = 'expired@example.com'
  const started = Date.now()
  const expiredOtp = await send(expiredEmail)
  const [stored] = await db.select().from(verification)
  expect(stored.expiresAt.getTime() - started).toBeGreaterThanOrEqual(299_000)
  expect(stored.expiresAt.getTime() - started).toBeLessThanOrEqual(301_000)
  await db.update(verification).set({ expiresAt: new Date(Date.now() - 1) })
  expect(
    (await post('/sign-in/email-otp', { email: expiredEmail, otp: expiredOtp })).status,
  ).toBeGreaterThanOrEqual(400)
  expect(await db.select().from(user)).toHaveLength(0)
})

it('throttles each email across networks and allows ten addresses sharing a network per minute', async () => {
  const sent: Array<{ to: string; text: string }> = []
  const bindings = {
    ...env,
    APP_URL: 'https://hiko.example.com',
    ENVIRONMENT: 'production',
    MAIL_PROVIDER: 'cloudflare',
    EMAIL: {
      send: async (mail: { to: string; text: string }) => {
        sent.push(mail)
      },
    } as unknown as Cloudflare.Env['EMAIL'],
  }
  const auth = createAuth(bindings)
  const send = (email: string, ip = '192.0.2.1') =>
    auth.handler(
      new Request(`${bindings.APP_URL}/api/auth/email-otp/send-verification-otp`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: bindings.APP_URL, 'cf-connecting-ip': ip },
        body: JSON.stringify({ email, type: 'sign-in' }),
      }),
    )
  expect((await send('person@example.com')).status).toBe(200)
  expect((await send('PERSON@example.com', '192.0.2.2')).status).toBe(429)
  expect(sent).toHaveLength(1)
  await createDb(env.DB)
    .update(rateLimit)
    .set({ lastRequest: Date.now() - 61_000 })
    .where(eq(rateLimit.key, 'otp:person@example.com'))
  expect((await send('person@example.com', '192.0.2.3')).status).toBe(200)
  for (let index = 0; index < 10; index++)
    expect((await send(`shared-${index}@example.com`, '192.0.2.4')).status).toBe(200)
  expect((await send('shared-extra@example.com', '192.0.2.4')).status).toBe(429)
  expect(sent).toHaveLength(12)
})

it('audits invitation resends, acceptance and decline with the acting person', async () => {
  const db = createDb(env.DB)
  const auth = createAuth(env)
  const post = (path: string, body: object, cookie = '') =>
    auth.handler(
      new Request(`${env.APP_URL}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: env.APP_URL, cookie },
        body: JSON.stringify(body),
      }),
    )
  const signIn = async (email: string) => {
    expect((await post('/email-otp/send-verification-otp', { email, type: 'sign-in' })).status).toBe(200)
    const [mail] = await db
      .select()
      .from(localMail)
      .where(and(eq(localMail.recipient, email), eq(localMail.subject, 'Your Hiko sign-in code')))
    const response = await post('/sign-in/email-otp', { email, otp: mail.body.match(/\b\d{6}\b/)![0] })
    expect(response.status).toBe(200)
    return response.headers
      .getSetCookie()
      .map((value) => value.split(';')[0])
      .join('; ')
  }
  const ownerCookie = await signIn('inviter@example.com')
  const created = await post('/organization/create', { name: 'Team', slug: 'team' }, ownerCookie)
  expect(created.status, await created.clone().text()).toBe(200)
  const org = ((await created.json()) as { id: string }).id
  const [owner] = await db.select().from(user).where(eq(user.email, 'inviter@example.com'))
  for (const [email, action] of [
    ['accepted@example.com', 'accept'],
    ['declined@example.com', 'reject'],
  ] as const) {
    const invited = await post(
      '/organization/invite-member',
      { organizationId: org, email, role: 'editor' },
      ownerCookie,
    )
    expect(invited.status, await invited.clone().text()).toBe(200)
    const invitation = (await invited.json()) as { id: string; expiresAt: string }
    expect(new Date(invitation.expiresAt).getTime() - Date.now()).toBeGreaterThan(47 * 60 * 60 * 1_000)
    const resent = await post(
      '/organization/invite-member',
      { organizationId: org, email, role: 'editor', resend: true },
      ownerCookie,
    )
    expect(resent.status, await resent.clone().text()).toBe(200)
    const recipientCookie = await signIn(email)
    const response = await post(
      `/organization/${action}-invitation`,
      { invitationId: invitation.id },
      recipientCookie,
    )
    expect(response.status, await response.clone().text()).toBe(200)
  }
  const resends = await db.select().from(audit).where(eq(audit.action, 'invitation.resent'))
  expect(resends).toHaveLength(2)
  expect(
    resends.every((entry) => entry.actorId === owner.id && entry.targetLabel.endsWith('@example.com')),
  ).toBe(true)
  const [accepted] = await db.select().from(user).where(eq(user.email, 'accepted@example.com'))
  const [declined] = await db.select().from(user).where(eq(user.email, 'declined@example.com'))
  expect(await db.select().from(audit).where(eq(audit.action, 'member.joined'))).toMatchObject([
    { actorId: accepted.id, targetLabel: accepted.email, details: { via: 'invitation' } },
  ])
  expect(await db.select().from(audit).where(eq(audit.action, 'invitation.declined'))).toMatchObject([
    { actorId: declined.id, targetLabel: declined.email },
  ])
})
