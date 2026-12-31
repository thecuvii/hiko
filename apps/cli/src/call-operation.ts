import type { AutomationOperation } from '@hiko/automation-contract/automation-contract'
import type { CliOptions, CliRuntime } from './cli-types'
import { createApiClient } from './create-api-client'
import { resolveCredentials } from './resolve-credentials'

export async function callOperation(
  runtime: CliRuntime,
  options: CliOptions,
  operation: AutomationOperation,
  input: unknown,
): Promise<unknown> {
  const credentials = await resolveCredentials(runtime, options)
  return createApiClient(credentials, runtime.fetch)(operation, input)
}
