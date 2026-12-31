import { createRequestLogger } from 'evlog'
import type { RequestLogger } from 'evlog'
import { AppError } from './app-error'
import { LoggerContext } from './logger-context.server'
import { recordFailure } from './record-failure.server'

// Host dispatch owns the only request event, including binding acquisition and rendering.
export function withRequestLog(request: Request, handle: (log: RequestLogger) => Promise<Response>) {
  // Compact hex keeps digit-rich UUIDs intact through evlog's built-in PII masking.
  const requestId = crypto.randomUUID().replaceAll('-', '')
  const cfRay = request.headers.get('cf-ray')
  const log = createRequestLogger({
    requestId,
    method: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'].includes(request.method)
      ? request.method
      : 'OTHER',
    // Dispatch and Elysia replace this with controlled labels, never incoming slugs or URLs.
    path: '/request',
  })
  log.set({
    // A returned Response may still be streaming. This event ends when it is ready, not consumed.
    durationKind: 'response-ready',
    // The hex prefix prevents an all-numeric Ray ID from looking like a credit-card number.
    ...(cfRay && /^[0-9a-f]{16}(?:-[A-Z]{3})?$/.test(cfRay) ? { cfRay: `0x${cfRay}` } : {}),
  })
  return LoggerContext.scope.storage.run(log, async () => {
    try {
      const response = await handle(log)
      log.set({ status: response.status })
      if (response.status >= 500) {
        log.setLevel('error')
        log.set({ failed: true, failureReason: log.getContext().failureReason ?? 'UNKNOWN' })
      }
      const result = new Response(response.body, response)
      result.headers.set('X-Request-ID', requestId)
      return result
    } catch (error) {
      recordFailure(log, error)
      log.set({ status: error instanceof AppError ? error.status : 500 })
      throw error
    } finally {
      log.emit()
    }
  })
}
