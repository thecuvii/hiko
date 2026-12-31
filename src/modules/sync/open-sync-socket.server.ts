import { Effect, Option } from 'effect'
import { AppError } from '@/server/app-error'
import { assertSameOrigin } from '@/server/assert-same-origin.server'
import { authenticateRequest } from '@/server/authenticate-request.server'
import { LoggerContext } from '@/server/logger-context.server'
import { runEffect } from '@/server/run-effect.server'

// Only signed-in members reach their organization's socket, never API keys; it carries sync ids, never data.
export async function openSyncSocket(request: Request, env: Cloudflare.Env, organizationId: string) {
  assertSameOrigin(request, env)
  if (request.headers.has('authorization'))
    throw new AppError({ code: 'UNAUTHORIZED', message: 'Sign in to open this socket.', status: 401 })
  await runEffect(
    authenticateRequest(request, env, organizationId).pipe(
      Effect.tap((actor) =>
        Effect.flatMap(Effect.serviceOption(LoggerContext), (context) =>
          Effect.sync(() => {
            if (Option.isSome(context))
              context.value.set({
                organizationId: actor.organizationId,
                actor: { type: actor.type, id: actor.id },
              })
          }),
        ),
      ),
      Effect.asVoid,
    ),
  )
  return env.ORGANIZATION_SYNC.getByName(organizationId).fetch(request)
}
