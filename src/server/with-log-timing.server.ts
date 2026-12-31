import { Effect, Exit, Option } from 'effect'
import { LoggerContext } from './logger-context.server'

type Operation =
  | 'linkResolve'
  | 'linkAuthorize'
  | 'linkWorkflow'
  | 'metadataFetch'
  | 'analyticsQuery'
  | 'assistantRun'
type Timing = { count: number; totalMs: number; failures: number }

// Sum completed operation durations, including failures; parallel totals are not wall time.
export const withLogTiming =
  (operation: Operation) =>
  <A, E, R>(effect: Effect.Effect<A, E, R>) =>
    Effect.gen(function* () {
      const context = yield* Effect.serviceOption(LoggerContext)
      const started = performance.now()
      return yield* effect.pipe(
        Effect.onExit((exit) =>
          Effect.sync(() => {
            if (Option.isNone(context)) return
            const log = context.value
            // This helper is the sole writer of the controlled timing fields.
            const timings = log.getContext().timings as Partial<Record<Operation, Timing>> | undefined
            const previous = timings?.[operation]
            log.set({
              timings: {
                [operation]: {
                  count: (previous?.count ?? 0) + 1,
                  totalMs: (previous?.totalMs ?? 0) + Math.max(0, Math.round(performance.now() - started)),
                  failures: (previous?.failures ?? 0) + (Exit.isFailure(exit) ? 1 : 0),
                },
              },
            })
          }),
        ),
      )
    })
