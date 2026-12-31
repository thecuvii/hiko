import { Effect } from 'effect'
import { and, eq } from 'drizzle-orm'
import { createDb } from './db.server'
import { attempt } from './attempt'
import { fail } from './fail'
import { sha256 } from './sha256'
import { readSession } from '@/modules/auth/session.server'
import { isInstanceAdmin } from '@/modules/auth/instance-admin.server'
import { member } from '@/modules/organizations/organization.table'
import { isRole } from '@/modules/organizations/is-role'
import { apiKey } from '@/modules/api-keys/api-key.table'

// Resolves an API key or a verified member session into an organization actor.
export const authenticateRequest = (request: Request, bindings: Cloudflare.Env, organizationId: string) =>
  Effect.gen(function* () {
    const db = createDb(bindings.DB)
    const bearer = request.headers.get('authorization')
    if (bearer) {
      if (!/^Bearer hiko_[a-f0-9]{64}$/.test(bearer))
        return yield* fail('UNAUTHORIZED', 'Invalid API key.', 401)
      const hash = yield* attempt(() => sha256(bearer.slice(7)))
      const key = yield* attempt(() =>
        db
          .select()
          .from(apiKey)
          .where(and(eq(apiKey.tokenHash, hash), eq(apiKey.organizationId, organizationId)))
          .get(),
      )
      if (!key || key.revokedAt || (key.expiresAt && key.expiresAt <= Date.now()))
        return yield* fail('UNAUTHORIZED', 'Invalid or expired API key.', 401)
      if (!(yield* attempt(() => bindings.API_KEY_RATE_LIMITER.limit({ key: key.id }))).success)
        return yield* fail('RATE_LIMITED', 'API key rate limit exceeded. Try again in one minute.', 429)
      const now = Date.now()
      if (!key.lastUsedAt || key.lastUsedAt < now - 60_000)
        yield* attempt(() => db.update(apiKey).set({ lastUsedAt: now }).where(eq(apiKey.id, key.id)))
      return {
        type: 'api_key' as const,
        id: key.id,
        name: key.name,
        userId: null,
        organizationId,
        role: 'viewer' as const,
        scopes: key.scopes,
        instanceAdmin: false,
      }
    }
    const session = yield* readSession(request, bindings)
    if (!session) return yield* fail('UNAUTHORIZED', 'Sign in to continue.', 401)
    const membership = yield* attempt(() =>
      db
        .select()
        .from(member)
        .where(and(eq(member.organizationId, organizationId), eq(member.userId, session.user.id)))
        .get(),
    )
    if (!membership || !isRole(membership.role))
      return yield* fail('FORBIDDEN', 'You do not belong to this organization.', 403)
    return {
      type: 'user' as const,
      id: session.user.id,
      name: session.user.name || session.user.email,
      userId: session.user.id,
      organizationId,
      role: membership.role,
      scopes: null,
      instanceAdmin: isInstanceAdmin(bindings, session.user.email),
    }
  })
