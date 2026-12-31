import { Effect } from 'effect'
import type { AppError } from './app-error'
import { runEffect } from './run-effect.server'
import { serviceLayers } from './service-layers.server'
import type { Services } from './service-layers.server'

// For session-scoped operations that act for a person rather than an organization member.
export const runWithServices = <A>(
  bindings: Cloudflare.Env,
  operation: Effect.Effect<A, AppError, Services>,
  signal?: AbortSignal,
) => runEffect(operation.pipe(Effect.provide(serviceLayers(bindings))), signal)
