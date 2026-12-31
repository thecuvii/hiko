import { createReadStream } from 'node:fs'
import type { CliRuntime } from './cli-types'
import { readBoundedInput } from './read-bounded-input'

export async function readJsonInput(
  runtime: CliRuntime,
  options: { file?: string; stdin?: boolean },
): Promise<Record<string, unknown>> {
  if ((options.file !== undefined) === (options.stdin === true))
    throw new Error('Provide exactly one of --file PATH or --stdin for the JSON body.')
  if (options.stdin && runtime.stdin.isTTY) throw new Error('Pipe JSON into --stdin, or use --file PATH.')
  let content: string
  try {
    content = await readBoundedInput(
      options.file === undefined ? runtime.stdin : createReadStream(options.file),
      65_536,
    )
  } catch {
    throw new Error('Could not read JSON input. Provide an accessible file or pipe with at most 64 KiB.')
  }
  try {
    const value: unknown = JSON.parse(content)
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected object.')
    return value as Record<string, unknown>
  } catch {
    throw new Error('Input must be a valid JSON object.')
  }
}
