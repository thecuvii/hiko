import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { Effect } from 'effect'
import { eq } from 'drizzle-orm'
import { expect, it, vi } from 'vitest'
import { createDb } from '@/server/db.server'
import { handleRequest } from '@/server/request.server'
import { serviceLayers } from '@/server/service-layers.server'
import type { Services } from '@/server/service-layers.server'
import { createAuth } from '@/modules/auth/auth.server'
import { Actor } from '@/modules/auth/actor.server'
import { safeRedirect } from '@/modules/auth/safe-redirect'
import { session, user } from '@/modules/auth/auth.table'
import { localMail } from '@/modules/notifications/mail.table'
import { createInviteLink } from '@/modules/organizations/create-invite-link.server'
import { getRoster } from '@/modules/organizations/get-roster.server'
import { exampleWorkspace } from '@/modules/organizations/example-workspace'
import { OrganizationRepository } from '@/modules/organizations/organization.repository.server'
import { invitation } from '@/modules/organizations/organization.table'
import type { Role } from '@/modules/organizations/permissions'
import { seedOrganization } from './seed-organization'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

it.each([
  '//evil.example',
  '/\\evil.example',
  '/\t/evil.example',
  '/\n/evil.example',
  '/\r\\evil.example',
  'https://evil.example',
  '',
  null,
])('rejects unsafe login destination %j', (value) => expect(safeRedirect(value)).toBe('/'))
it('preserves local login destinations with their query and fragment', () => {
  const path = '/invite?invitation=id#token=secret'
  expect(safeRedirect(path)).toBe(path)
})

async function seed() {
  const db = createDb(env.DB)
  const person = {
    id: 'owner',
    name: 'Owner',
    email: 'owner@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(person)
  const org = await seedOrganization(db, person)
  const identity = {
    type: 'user' as const,
    id: person.id,
    name: person.name,
    userId: person.id,
    organizationId: org,
    role: 'owner' as const,
    scopes: null,
    instanceAdmin: false,
  }
  // Service tests provide an authenticated actor; HTTP tests below resolve membership from the cookie.
  const provide = <A, E>(effect: Effect.Effect<A, E, Actor | Services>, role: Role = 'owner') =>
    Effect.runPromise(
      effect.pipe(Effect.provideService(Actor, { ...identity, role }), Effect.provide(serviceLayers(env))),
    )
  await provide(
    Effect.flatMap(OrganizationRepository, (repo) => repo.addExamples(exampleWorkspace(org, Date.now()))),
  )
  const auth = createAuth(env)
  const post = (path: string, body: object) =>
    auth.handler(
      new Request(`${env.APP_URL}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: env.APP_URL },
        body: JSON.stringify(body),
      }),
    )
  expect(
    (await post('/email-otp/send-verification-otp', { email: person.email, type: 'sign-in' })).status,
  ).toBe(200)
  const [mail] = await db.select().from(localMail).where(eq(localMail.recipient, person.email))
  const signedIn = await post('/sign-in/email-otp', {
    email: person.email,
    otp: mail.body.match(/\b\d{6}\b/)![0],
  })
  expect(signedIn.status).toBe(200)
  const cookie = signedIn.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ')
  await db.update(session).set({ activeOrganizationId: org })
  const remove = async () => {
    const context = createExecutionContext()
    const response = await handleRequest(
      new Request(`${env.APP_URL}/api/organizations/${org}`, {
        method: 'DELETE',
        headers: { cookie, origin: env.APP_URL },
      }),
      env,
      context,
      async () => new Response('management'),
    )
    await waitOnExecutionContext(context)
    return response
  }
  return { db, org, person, provide, remove }
}

it('limits pending invitations and usable invite links to member managers', async () => {
  const { db, org, provide } = await seed()
  await db.insert(invitation).values({
    id: 'pending',
    organizationId: org,
    email: 'invited@example.com',
    role: 'viewer',
    expiresAt: new Date(Date.now() + 60_000),
    createdAt: new Date(),
    inviterId: 'owner',
  })
  await provide(createInviteLink({ role: 'viewer', days: 1 }))
  for (const role of ['owner', 'admin'] as const) {
    const roster = await provide(getRoster, role)
    expect(roster.members).toHaveLength(1)
    expect(roster.invitations).toHaveLength(1)
    expect(roster.links).toHaveLength(1)
  }
  for (const role of ['editor', 'viewer'] as const) {
    const roster = await provide(getRoster, role)
    expect(roster.members).toHaveLength(1)
    expect(roster.invitations).toEqual([])
    expect(roster.links).toEqual([])
  }
})
