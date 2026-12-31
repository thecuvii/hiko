import { Effect, Option } from 'effect'
import { AppError } from '@/server/app-error'
import { LoggerContext } from '@/server/logger-context.server'
import { isInstanceAdmin } from '@/modules/auth/instance-admin.server'
import { readSession } from '@/modules/auth/session.server'
import { listMemberships } from './list-memberships.server'

// Cookie session for the workspace shell: memberships plus a public user slice.
export const readWorkspaceSession = (request: Request, env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const log = yield* Effect.serviceOption(LoggerContext)
    yield* Effect.sync(() => {
      if (Option.isSome(log)) log.value.set({ operation: 'session.read' })
    })
    const sessionStarted = performance.now()
    const value = yield* Effect.gen(function* () {
      // Session-only routes never accept API keys.
      if (request.headers.has('authorization'))
        return yield* Effect.fail(
          new AppError({
            code: 'UNAUTHORIZED',
            message: 'Session authentication is required.',
            status: 401,
          }),
        )
      return yield* readSession(request, env)
    }).pipe(
      Effect.ensuring(
        Effect.sync(() => {
          if (Option.isSome(log))
            log.value.set({ sessionReadMs: Math.round(performance.now() - sessionStarted) })
        }),
      ),
    )
    if (!value) return null
    yield* Effect.sync(() => {
      if (Option.isSome(log)) log.value.set({ operation: 'organizations.memberships' })
    })
    const membershipsStarted = performance.now()
    const data = yield* listMemberships(value.user.id, value.session.activeOrganizationId).pipe(
      Effect.ensuring(
        Effect.sync(() => {
          if (Option.isSome(log))
            log.value.set({
              membershipsReadMs: Math.round(performance.now() - membershipsStarted),
            })
        }),
      ),
    )
    return {
      ...data,
      user: { id: value.user.id, name: value.user.name, email: value.user.email },
      instanceAdmin: isInstanceAdmin(env, value.user.email),
    }
  })

export type Session = Effect.Success<ReturnType<typeof readWorkspaceSession>>
