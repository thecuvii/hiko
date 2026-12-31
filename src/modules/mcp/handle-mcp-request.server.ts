import { createMcpHandler, hostHeaderValidationResponse } from '@modelcontextprotocol/server'
import { automationContract } from '@hiko/automation-contract/automation-contract'
import type { AutomationOperation } from '@hiko/automation-contract/automation-contract'
import { AppError } from '@/server/app-error'
import { authenticateRequest } from '@/server/authenticate-request.server'
import { LoggerContext } from '@/server/logger-context.server'
import { readBoundedJson } from '@/server/read-bounded-json.server'
import { recordFailure } from '@/server/record-failure.server'
import { runEffect } from '@/server/run-effect.server'
import { createMcpServer } from './create-mcp-server.server'

// Streamable HTTP shares the existing Worker and its organization-scoped API keys.
export async function handleMcpRequest(request: Request, env: Cloudflare.Env, organizationId: string) {
  try {
    const canonical = new URL(env.APP_URL)
    if (new URL(request.url).host !== canonical.host)
      throw new AppError({ code: 'FORBIDDEN', message: 'Untrusted resource host.', status: 403 })
    const origin = request.headers.get('origin')
    if (origin && origin !== canonical.origin)
      throw new AppError({ code: 'FORBIDDEN', message: 'Untrusted Origin.', status: 403 })
    const hostRejection = hostHeaderValidationResponse(request, [canonical.hostname])
    if (hostRejection) return hostRejection
    // Native clients must supply a key; a management cookie never authenticates MCP.
    if (!request.headers.get('authorization'))
      throw new AppError({ code: 'UNAUTHORIZED', message: 'An API key is required.', status: 401 })
    const actor = await runEffect(authenticateRequest(request, env, organizationId))
    LoggerContext.scope.storage.getStore()?.set({
      organizationId: actor.organizationId,
      actor: { type: actor.type, id: actor.id },
    })
    const parsedBody: unknown = request.method === 'POST' ? await readBoundedJson(request) : undefined
    // One authenticated request consumes one rate-limit allowance and may invoke only one tool.
    if (Array.isArray(parsedBody))
      throw new AppError({
        code: 'INVALID_REQUEST',
        message: 'MCP batches are not supported. Send one message per request.',
        status: 400,
      })
    // Hints never authorize a write; reject insufficient scopes before SDK dispatch.
    if (
      typeof parsedBody === 'object' &&
      parsedBody !== null &&
      'method' in parsedBody &&
      parsedBody.method === 'tools/call'
    ) {
      const params = 'params' in parsedBody ? parsedBody.params : undefined
      const name: unknown =
        typeof params === 'object' && params !== null && 'name' in params ? params.name : undefined
      if (typeof name === 'string' && Object.hasOwn(automationContract, name)) {
        const required = automationContract[name as AutomationOperation].scope
        if (!actor.scopes?.includes(required))
          throw new AppError({
            code: 'INSUFFICIENT_SCOPE',
            message: `The ${required} scope is required.`,
            status: 403,
          })
      }
    }
    const handler = createMcpHandler(() => createMcpServer(actor, env), {
      legacy: 'stateless',
      responseMode: 'json',
      maxSubscriptions: 0,
    })
    return await handler.fetch(request, {
      ...(request.method === 'POST' ? { parsedBody } : {}),
      authInfo: {
        token: request.headers.get('authorization')!.slice(7),
        clientId: actor.id,
        scopes: [...(actor.scopes ?? [])],
        extra: { organizationId: actor.organizationId },
      },
    })
  } catch (error) {
    const known = error instanceof AppError
    const status = known ? error.status : 500
    const code = known && status < 500 ? error.code : 'INTERNAL_ERROR'
    const message = known && status < 500 ? error.message : 'Unable to complete the request.'
    const log = LoggerContext.scope.storage.getStore()
    if (status >= 500 && log) recordFailure(log, error, 'mcp.request')
    return Response.json(
      { error: { code, message } },
      {
        status,
        headers: {
          'Cache-Control': 'no-store',
          ...(status === 401 ? { 'WWW-Authenticate': 'Bearer realm="hiko"' } : {}),
          ...(code === 'INSUFFICIENT_SCOPE'
            ? { 'WWW-Authenticate': 'Bearer error="insufficient_scope"' }
            : {}),
        },
      },
    )
  }
}
