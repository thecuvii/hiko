import type { Readable, Writable } from 'node:stream'

export type CliOptions = {
  profile?: string
  url?: string
  organization?: string
  json?: boolean
}

export type Credentials = { origin: string; organizationId: string; token: string }
export type Profiles = { profiles: Record<string, Credentials> }

export type CliRuntime = {
  env: NodeJS.ProcessEnv
  configFile: string
  fetch: typeof fetch
  stdin: Readable & { isTTY?: boolean }
  stdout: Pick<Writable, 'write'>
  stderr: Pick<Writable, 'write'>
}
