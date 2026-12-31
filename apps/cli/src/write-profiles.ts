import { randomUUID } from 'node:crypto'
import { rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Profiles } from './cli-types'

// The caller holds the shared credential lock.
export async function writeProfiles(file: string, value: Profiles): Promise<void> {
  const content = `${JSON.stringify(value)}\n`
  if (Buffer.byteLength(content) > 262_144)
    throw new Error('Too many saved credentials. Remove unused profiles first.')
  const temporary = join(dirname(file), `.config-${randomUUID()}.tmp`)
  try {
    await writeFile(temporary, content, { mode: 0o600, flag: 'wx' })
    await rename(temporary, file)
  } finally {
    await rm(temporary, { force: true })
  }
}
