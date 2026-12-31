import { Effect } from 'effect'
import { AppError } from './app-error'

export const attempt = <A>(run: () => Promise<A>, message = 'The operation could not be completed.') =>
  Effect.tryPromise({
    try: run,
    catch: (cause) =>
      cause instanceof AppError ? cause : new AppError({ code: 'UNAVAILABLE', message, status: 503, cause }),
  })
