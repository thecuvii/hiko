import type { Credentials } from './cli-types'
import { readProfiles } from './read-profiles'
import { withCredentialLock } from './with-credential-lock'
import { writeProfiles } from './write-profiles'

export async function saveProfile(file: string, name: string, credentials: Credentials): Promise<void> {
  await withCredentialLock(file, async () => {
    const value = await readProfiles(file)
    value.profiles[name] = credentials
    await writeProfiles(file, value)
  })
}
