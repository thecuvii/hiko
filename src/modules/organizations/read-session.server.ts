import { getRequest } from '@tanstack/react-start/server'
import { createRequestLogger } from 'evlog'
import { ApiError } from '@/modules/api/api-error'
import { AppError } from '@/server/app-error'
import { getBindings } from '@/server/bindings.cf.server'
import { LoggerContext } from '@/server/logger-context.server'
import { recordFailure } from '@/server/record-failure.server'
import { runWithServices } from '@/server/run-with-services.server'
import { readWorkspaceSession, type Session } from './read-workspace-session.server'

const sessions = new WeakMap<Request, Promise<Session>>()

export async function readSessionServer(signal?: AbortSignal): Promise<Session> {
  const parent = LoggerContext.scope.storage.getStore()?.getContext()
  const operation = 'session.prefetch'
  const log = createRequestLogger({ requestId: crypto.randomUUID().replaceAll('-', '') })
  log.set({
    operation,
    durationKind: 'job',
    ...(parent
      ? {
          parentRequestId: parent.requestId,
          environment: parent.environment,
          version: parent.version,
          cfRay: parent.cfRay,
        }
      : {}),
  })
  return LoggerContext.scope.storage.run(log, async () => {
    try {
      signal?.throwIfAborted()
      const request = getRequest()
      const env = getBindings(request)
      if (new URL(request.url).host !== new URL(env.APP_URL).host)
        throw new AppError({ code: 'NOT_FOUND', message: 'Page not found.', status: 404 })
      let pending = sessions.get(request)
      if (!pending) {
        pending = runWithServices(env, readWorkspaceSession(request, env), signal)
        sessions.set(request, pending)
      }
      const session = await pending
      signal?.throwIfAborted()
      log.set({ outcome: 'success' })
      return session
    } catch (error) {
      const aborted = signal?.aborted
      const known = error instanceof AppError
      if (aborted) {
        log.setLevel('info')
        log.set({ outcome: 'canceled' })
      } else {
        if (!known || error.status >= 500) recordFailure(log, error, operation)
        log.set({ outcome: 'error', errorCode: known ? error.code : 'INTERNAL_ERROR' })
      }
      const publicError = new ApiError(
        aborted ? 'REQUEST_ABORTED' : known ? error.code : 'INTERNAL_ERROR',
        aborted ? 'The request was canceled.' : known ? error.message : 'An unexpected error occurred.',
      )
      delete publicError.stack
      throw publicError
    } finally {
      log.set({ operation })
      log.emit()
    }
  })
}
