import { open } from 'node:fs/promises'
import type { Profiles } from './cli-types'
import { normalizeOrigin } from './normalize-origin'
import { profileName } from './profile-name'
import { readBoundedInput } from './read-bounded-input'
import { validateOrganizationId } from './validate-organization-id'
import { validateToken } from './validate-token'

export async function readProfiles(file: string): Promise<Profiles> {
  let handle
  try {
    handle = await open(file, 'r')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { profiles: {} }
    throw new Error('Could not read Hiko credentials. Check config file permissions.', { cause: error })
  }
  try {
    const content = await readBoundedInput(handle.createReadStream({ autoClose: false }), 262_144)
    const parsed: unknown = JSON.parse(content)
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('profiles' in parsed) ||
      !parsed.profiles ||
      typeof parsed.profiles !== 'object' ||
      Array.isArray(parsed.profiles)
    )
      throw new Error('Invalid profiles.')
    const profiles: Profiles['profiles'] = Object.create(null)
    for (const [name, credentials] of Object.entries(parsed.profiles)) {
      profileName(name)
      if (!credentials || typeof credentials !== 'object') throw new Error('Invalid profile.')
      const { origin, organizationId, token } = credentials as Record<string, unknown>
      if (typeof origin !== 'string' || typeof organizationId !== 'string' || typeof token !== 'string')
        throw new Error('Invalid profile credentials.')
      profiles[name] = {
        origin: normalizeOrigin(origin),
        organizationId: validateOrganizationId(organizationId),
        token: validateToken(token),
      }
    }
    return { profiles }
  } catch {
    throw new Error('Saved Hiko credentials are invalid. Repair or remove the config file before retrying.')
  } finally {
    await handle.close()
  }
}
