import { homedir } from 'node:os'
import { join } from 'node:path'
import type { CliRuntime } from './cli-types'

export function createCliRuntime(overrides: Partial<CliRuntime> = {}): CliRuntime {
  const env = overrides.env ?? process.env
  return {
    env,
    configFile: join(env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'hiko', 'config.json'),
    fetch,
    stdin: process.stdin,
    stdout: process.stdout,
    stderr: process.stderr,
    ...overrides,
  }
}
