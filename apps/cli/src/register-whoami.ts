import type { CAC } from 'cac'
import { callOperation } from './call-operation'
import type { CliOptions, CliRuntime } from './cli-types'
import { printResult } from './print-result'

export function registerWhoami(cli: CAC, runtime: CliRuntime): void {
  cli.command('whoami', 'Show the organization and API key scopes').action(async (options: CliOptions) => {
    printResult(runtime, options, await callOperation(runtime, options, 'whoami', {}))
  })
}
