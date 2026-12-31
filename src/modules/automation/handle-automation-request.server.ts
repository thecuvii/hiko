import { Effect } from 'effect'
import { Value } from '@sinclair/typebox/value'
import { automationContract } from '@hiko/automation-contract/automation-contract'
import type { AutomationOperation } from '@hiko/automation-contract/automation-contract'
import { AppError } from '@/server/app-error'
import { LoggerContext } from '@/server/logger-context.server'
import { readBoundedJson } from '@/server/read-bounded-json.server'
import { recordFailure } from '@/server/record-failure.server'
import { runWithActor } from '@/server/run-with-actor.server'
import { automationOperation } from './automation-operation.server'

// Management Host dispatch calls this handler. Every operation requires an organization-bound API key.
export async function handleAutomationRequest(
  request: Request,
  env: Cloudflare.Env,
  organizationId: string,
  operationName = new URL(request.url).pathname.split('/').at(-1) ?? '',
): Promise<Response> {
  const headers = new Headers({ 'Cache-Control': 'no-store' })
  const log = LoggerContext.scope.storage.getStore()
  log?.set({ path: '/api/organizations/:organizationId/automation/:operation' })
  try {
    const canonical = new URL(env.APP_URL)
    if (new URL(request.url).host !== canonical.host)
      throw new AppError({ code: 'FORBIDDEN', message: 'Untrusted resource host.', status: 403 })
    const origin = request.headers.get('origin')
    if (origin && origin !== canonical.origin)
      throw new AppError({ code: 'FORBIDDEN', message: 'Untrusted Origin.', status: 403 })
    if (!/^Bearer hiko_[a-f0-9]{64}$/.test(request.headers.get('authorization') ?? ''))
      throw new AppError({
        code: 'UNAUTHORIZED',
        message: 'Use an API key to access automation.',
        status: 401,
      })
    if (!Object.hasOwn(automationContract, operationName))
      throw new AppError({ code: 'NOT_FOUND', message: 'Automation operation not found.', status: 404 })
    if (request.method !== 'POST') {
      headers.set('Allow', 'POST')
      throw new AppError({
        code: 'METHOD_NOT_ALLOWED',
        message: 'Use POST for automation operations.',
        status: 405,
      })
    }
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
      throw new AppError({ code: 'INVALID_CONTENT_TYPE', message: 'Send application/json.', status: 415 })
    const operation = operationName as AutomationOperation
    log?.set({ operation: `automation.${operation}` })
    const result = await runWithActor(
      request,
      env,
      organizationId,
      Effect.tryPromise({
        try: () => readBoundedJson(request),
        catch: (cause) =>
          cause instanceof AppError
            ? cause
            : new AppError({ code: 'INVALID_REQUEST', message: 'The request is invalid.', status: 400 }),
      }).pipe(Effect.flatMap((input) => automationOperation(operation, input, env))),
    )
    if (!Value.Check(automationContract[operation].output, result))
      throw new AppError({
        code: 'INTERNAL_ERROR',
        message: 'The operation returned an invalid response.',
        status: 500,
      })
    return Response.json(result, { headers })
  } catch (cause) {
    const error =
      cause instanceof AppError
        ? cause
        : new AppError({ code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.', status: 500 })
    log?.set({ errorCode: error.code })
    if (error.status >= 500 && log) recordFailure(log, cause)
    if (error.status === 401) headers.set('WWW-Authenticate', 'Bearer realm="Hiko automation"')
    return Response.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status, headers },
    )
  }
}
