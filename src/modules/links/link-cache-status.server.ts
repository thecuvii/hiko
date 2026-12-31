import { Effect, Option } from 'effect'
import { LoggerContext } from '@/server/logger-context.server'

// Records what a resolution cache operation did on the request log, never its keys or values.
export const linkCacheStatus = (operation: string, status: string) =>
  Effect.gen(function* () {
    const log = yield* Effect.serviceOption(LoggerContext)
    if (Option.isSome(log)) log.value.set({ linkCache: { [operation]: status } })
  })
