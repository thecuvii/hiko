import type { RequestLogger } from 'evlog'
import { AppError } from './app-error'
import { failureReason } from './failure-reason'

// Only allowlisted diagnostics leave the error boundary. Never pass a raw cause to evlog.
export function recordFailure(log: RequestLogger, error: unknown, operation?: string) {
  const context = log.getContext()
  const reason = failureReason(error)
  const diagnostic = {
    operation,
    errorCode: error instanceof AppError ? error.code : 'INTERNAL_ERROR',
    failureReason: reason,
  }
  log.setLevel('error')
  log.set({
    failed: true,
    // Better Auth can replace the original exception with a cause-less APIError.
    failureReason: reason === 'UNKNOWN' ? (context.failureReason ?? reason) : reason,
    ...(operation
      ? // evlog merges arrays by appending: submitting the old array would duplicate diagnostics.
        {
          diagnostics:
            Array.isArray(context.diagnostics) && context.diagnostics.length >= 12 ? [] : [diagnostic],
        }
      : { errorCode: diagnostic.errorCode }),
  })
}
