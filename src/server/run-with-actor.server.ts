import { Effect, Option } from 'effect'
import type { AppError } from './app-error'
import { Actor } from '@/modules/auth/actor.server'
import { authenticateRequest } from './authenticate-request.server'
import { runEffect } from './run-effect.server'
import { serviceLayers } from './service-layers.server'
import type { Services } from './service-layers.server'
import { LoggerContext } from './logger-context.server'

export const runWithActor = <A>(
  request: Request,
  bindings: Cloudflare.Env,
  org: string,
  operation: Effect.Effect<A, AppError, Services | Actor>,
) =>
  runEffect(
    Effect.flatMap(
      authenticateRequest(request, bindings, org).pipe(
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
      ),
      (actor) => operation.pipe(Effect.provideService(Actor, actor), Effect.provide(serviceLayers(bindings))),
    ),
  )
