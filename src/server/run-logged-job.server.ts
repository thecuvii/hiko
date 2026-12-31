import { createRequestLogger } from 'evlog'
import type { RequestLogger } from 'evlog'
import { LoggerContext } from './logger-context.server'
import { recordFailure } from './record-failure.server'

// The caller gives this entire promise to waitUntil; never mutate an emitted parent event.
export function runLoggedJob<A>(
  operation: string,
  work: (log: RequestLogger) => Promise<A>,
  parent: RequestLogger | null = LoggerContext.scope.storage.getStore() ?? null,
) {
  const context = parent?.getContext()
  const log = createRequestLogger({ requestId: crypto.randomUUID().replaceAll('-', '') })
  log.set({
    operation,
    durationKind: 'job',
    ...(context
      ? {
          parentRequestId: context.requestId,
          environment: context.environment,
          version: context.version,
          cfRay: context.cfRay,
        }
      : {}),
  })
  return LoggerContext.scope.storage.run(log, async () => {
    try {
      return await work(log)
    } catch (error) {
      recordFailure(log, error)
      return null
    } finally {
      log.emit()
    }
  })
}
