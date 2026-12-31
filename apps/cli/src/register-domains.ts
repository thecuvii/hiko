import type { CAC } from 'cac'
import { callOperation } from './call-operation'
import type { CliOptions, CliRuntime } from './cli-types'
import { definedInput } from './defined-input'
import { printResult } from './print-result'

export function registerDomains(cli: CAC, runtime: CliRuntime): void {
  cli
    .command('domains <action>', 'List organization domains')
    .option('--tz <timezone>', 'IANA timezone, default UTC')
    .action(async (action: string, options: CliOptions & { tz?: string }) => {
      if (action !== 'list') throw new Error('Unknown domains action. Use domains list.')
      printResult(
        runtime,
        options,
        await callOperation(runtime, options, 'list_domains', definedInput({ tz: options.tz })),
      )
    })
}
