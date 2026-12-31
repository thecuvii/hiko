import { Cause, Effect, Exit, Option } from 'effect'
import { AppError } from './app-error'
import { LoggerContext } from './logger-context.server'

export async function runEffect<A>(
  effect: Effect.Effect<A, AppError, never>,
  signal?: AbortSignal,
): Promise<A> {
  signal?.throwIfAborted()
  const log = LoggerContext.scope.storage.getStore()
  const exit = await Effect.runPromiseExit(log ? Effect.provideService(effect, LoggerContext, log) : effect, {
    signal,
  })
  signal?.throwIfAborted()
  if (Exit.isSuccess(exit)) return exit.value
  const error = Cause.findErrorOption(exit.cause)
  if (Option.isSome(error)) throw error.value
  throw new AppError({
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred.',
    status: 500,
    cause: Cause.squash(exit.cause),
  })
}
