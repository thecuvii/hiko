import handler from '@tanstack/react-start/server-entry'
import { getBindings } from './bindings.cf.server'
import { handleRequest } from './request.server'
import { AppError } from './app-error'
import { withRequestLog } from './with-request-log.server'
import { recordFailure } from './record-failure.server'

export default {
  async fetch(request: Request & { waitUntil?: (promise: Promise<unknown>) => void }) {
    return withRequestLog(request, async (log) => {
      try {
        const env = getBindings(request)
        return await handleRequest(
          request,
          env,
          {
            waitUntil(promise) {
              request.waitUntil?.(promise)
            },
          },
          async () => {
            const asset = ['GET', 'HEAD'].includes(request.method)
              ? await env.HIKO_ASSETS?.fetch(request)
              : undefined
            return asset && asset.status !== 404 ? asset : handler.fetch(request)
          },
        )
      } catch (error) {
        recordFailure(log, error)
        return Response.json(
          {
            error: {
              code: error instanceof AppError ? error.code : 'INTERNAL_ERROR',
              message: error instanceof AppError ? error.message : 'An unexpected error occurred.',
            },
          },
          {
            status: error instanceof AppError ? error.status : 500,
            headers: { 'Cache-Control': 'no-store' },
          },
        )
      }
    })
  },
}
