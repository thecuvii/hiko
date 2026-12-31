import type { CliOptions, CliRuntime } from './cli-types'
import { safeTerminalText } from './safe-terminal-text'

export function printResult(runtime: CliRuntime, options: CliOptions, value: unknown): void {
  const output = JSON.stringify(value, null, options.json ? undefined : 2)
  runtime.stdout.write(`${options.json ? output : safeTerminalText(output)}\n`)
}
