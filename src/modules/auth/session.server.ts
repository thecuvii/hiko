import { Effect, Option } from 'effect'
import { identifyUser } from 'evlog/better-auth'
import { AppError } from '@/server/app-error'
import { LoggerContext } from '@/server/logger-context.server'
import { createAuth } from './auth.server'

// A session counts only after email OTP has verified the address. Creating one already ensured the person's
// default organization, so reads stay a single lookup.
export const readSession = (request: Request, env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const log = yield* Effect.serviceOption(LoggerContext)
    const auth = createAuth(env)
    // SDK callbacks need the originating fiber's scope even when Effect shares a scheduler.
    const inScope = <A>(run: () => Promise<A>) =>
      Option.isSome(log) ? LoggerContext.scope.storage.run(log.value, run) : run()
    const value = yield* Effect.tryPromise({
      try: () => inScope(() => auth.api.getSession({ headers: request.headers })),
      catch: (cause) =>
        new AppError({
          code: 'SESSION_UNAVAILABLE',
          message: 'Could not read the session.',
          status: 503,
          cause,
        }),
    })
    if (!value?.user.emailVerified) return null
    yield* Effect.sync(() => {
      if (Option.isSome(log)) identifyUser(log.value, value, { fields: ['id'], session: false })
    })
    return value
  })
