import { Effect, Option } from 'effect'
import { createRequestLogger } from 'evlog'
import { LoggerContext } from './logger-context.server'
import { recordFailure } from './record-failure.server'

// Effect fibers use their explicit service, not the scheduler's ambient async context.
export const diagnoseFailure = (operation: string, error: unknown) =>
  Effect.flatMap(Effect.serviceOption(LoggerContext), (context) =>
    Effect.sync(() => {
      const log = Option.isSome(context)
        ? context.value
        : createRequestLogger({ requestId: crypto.randomUUID() })
      recordFailure(log, error, operation)
      if (Option.isNone(context)) {
        log.set({ operation })
        log.emit()
      }
    }),
  )
