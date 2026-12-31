import { McpServer } from '@modelcontextprotocol/server'
import { automationContract } from '@hiko/automation-contract/automation-contract'
import type { AutomationOperation } from '@hiko/automation-contract/automation-contract'
import { Effect } from 'effect'
import { Actor } from '@/modules/auth/actor.server'
import type { ActorInfo } from '@/modules/auth/actor.server'
import { automationOperation } from '@/modules/automation/automation-operation.server'
import { AppError } from '@/server/app-error'
import { LoggerContext } from '@/server/logger-context.server'
import { recordFailure } from '@/server/record-failure.server'
import { runEffect } from '@/server/run-effect.server'
import { serviceLayers } from '@/server/service-layers.server'
import { mcpSchema } from './mcp-schema'

// A server belongs to one authenticated request and one organization, never the isolate.
export function createMcpServer(actor: ActorInfo, env: Cloudflare.Env) {
  const server = new McpServer({ name: 'hiko', version: '1.0.0' })
  for (const operation of Object.keys(automationContract) as AutomationOperation[]) {
    const contract = automationContract[operation]
    server.registerTool(
      operation,
      {
        description: contract.description,
        inputSchema: mcpSchema(contract.input),
        outputSchema: mcpSchema(contract.output),
        annotations: {
          readOnlyHint: contract.readOnly,
          destructiveHint: operation === 'update_link' || operation === 'delete_link',
          idempotentHint: contract.readOnly,
          openWorldHint: false,
        },
      },
      async (input) => {
        try {
          const result = await runEffect(
            automationOperation(operation, input, env).pipe(
              Effect.provideService(Actor, actor),
              Effect.provide(serviceLayers(env)),
            ),
          )
          return { structuredContent: result, content: [{ type: 'text', text: JSON.stringify(result) }] }
        } catch (error) {
          const known = error instanceof AppError && error.status < 500
          const code = known ? error.code : 'INTERNAL_ERROR'
          const message = known ? error.message : 'Unable to complete the request.'
          const log = LoggerContext.scope.storage.getStore()
          if (!known && log) recordFailure(log, error, `automation.${operation}`)
          return {
            isError: true,
            content: [{ type: 'text', text: JSON.stringify({ error: { code, message } }) }],
          }
        }
      },
    )
  }
  return server
}
