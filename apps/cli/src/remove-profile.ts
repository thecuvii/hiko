import { readProfiles } from './read-profiles'
import { withCredentialLock } from './with-credential-lock'
import { writeProfiles } from './write-profiles'

export async function removeProfile(file: string, name: string): Promise<void> {
  await withCredentialLock(file, async () => {
    const value = await readProfiles(file)
    delete value.profiles[name]
    await writeProfiles(file, value)
  })
}
