import { Effect } from 'effect'
import { createAuth } from '@/modules/auth/auth.server'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { readBoundedJson } from '@/server/read-bounded-json.server'
import { runEffect } from '@/server/run-effect.server'
import { devtoolsEnabled } from './devtools-enabled'
import { devtoolsSeedIdentities } from './devtools-seed-identities'
import { devtoolsSeedOwner } from './devtools-seed-owner'
import { ensureDevtoolsIdentities } from './ensure-devtools-identities.server'
import { prepareDevtoolsIdentities } from './prepare-devtools-identities.server'
import { createDevtoolsFixturePlan } from './create-devtools-fixture-plan'
import { inspectDevtoolsFixtureConflicts } from './inspect-devtools-fixture-conflicts.server'
import { markDevtoolsReady } from './mark-devtools-ready.server'
import { readDevtoolsState } from './read-devtools-state.server'
import { seedDevtools } from './seed-devtools.server'
import { signInDevtoolsUser } from './sign-in-devtools-user.server'
import type { DevtoolsStatus, DevtoolsUser } from './devtools.types'

// The management Host dispatch calls this boundary; every mutation separately requires its exact local Origin.
export async function handleDevtoolsRequest(request: Request, env: Cloudflare.Env): Promise<Response> {
  const url = new URL(request.url)
  const origin = new URL(env.APP_URL).origin
  if (!devtoolsEnabled(env) || url.origin !== origin)
    throw new AppError({ code: 'NOT_FOUND', message: 'This route does not exist.', status: 404 })
  if (request.method === 'GET' && url.pathname === '/api/devtools') {
    const state = await runEffect(readDevtoolsState(env))
    const users: DevtoolsUser[] = state.users.length
      ? state.users
      : [
          devtoolsSeedOwner(),
          ...devtoolsSeedIdentities().teammates.map(({ id, name, email, role }) => ({
            id,
            name,
            email,
            role,
          })),
        ]
    return Response.json(
      {
        enabled: true,
        ready: state.ready,
        organizationId: 'demo-northstar',
        users,
        counts: state.counts,
      } satisfies DevtoolsStatus,
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }
  const setup = url.pathname === '/api/devtools/setup'
  const login = url.pathname === '/api/devtools/login'
  if ((!setup && !login) || request.method !== 'POST')
    throw new AppError({ code: 'NOT_FOUND', message: 'This route does not exist.', status: 404 })
  if (request.headers.get('origin') !== origin)
    throw new AppError({ code: 'INVALID_ORIGIN', message: 'Invalid request origin.', status: 403 })
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError({ code: 'INVALID_REQUEST', message: 'Send a JSON request.', status: 400 })
  return runEffect(
    Effect.gen(function* () {
      const body: unknown = yield* attempt(() => readBoundedJson(request))
      if (!body || typeof body !== 'object' || Array.isArray(body))
        return yield* fail('INVALID_REQUEST', 'The request is invalid.')
      if (setup && Object.keys(body).length)
        return yield* fail('INVALID_REQUEST', 'Demo setup does not accept a user override.')
      const state = yield* readDevtoolsState(env)
      const target = setup
        ? (state.owner ?? devtoolsSeedOwner())
        : 'userId' in body && typeof body.userId === 'string' && Object.keys(body).length === 1
          ? state.users.find((person) => person.id === body.userId)
          : undefined
      if (!target) return yield* fail('INVALID_USER', 'Choose a seeded demo user.', 400)
      if (!setup && !state.ready)
        return yield* fail('DEMO_INCOMPLETE', 'Finish demo setup before signing in as a demo user.', 409)
      let person = target
      if (setup) {
        const auth = createAuth(env)
        const identities = yield* prepareDevtoolsIdentities(auth, target)
        const fixtures = createDevtoolsFixturePlan(
          identities.owner,
          identities.teammates,
          identities.invitations.map(({ invitation, inviterName }) => ({
            id: invitation.id,
            email: invitation.email,
            role: invitation.role,
            inviterId: invitation.inviterId,
            inviterName,
            createdAt: invitation.createdAt.getTime(),
          })),
          identities.now,
        )
        // Known auth and product conflicts must all fail before Better Auth creates its first record.
        yield* inspectDevtoolsFixtureConflicts(env, fixtures)
        yield* ensureDevtoolsIdentities(auth, identities)
        yield* seedDevtools(env, fixtures)
        yield* markDevtoolsReady(auth)
        person = { ...identities.owner, role: 'owner' }
      }
      const signedIn = yield* signInDevtoolsUser(request, env, person.email, person.name)
      const headers = new Headers({ 'Cache-Control': 'no-store' })
      for (const cookie of signedIn.headers.getSetCookie()) headers.append('Set-Cookie', cookie)
      return Response.json({ organizationId: 'demo-northstar' }, { headers })
    }),
  )
}
