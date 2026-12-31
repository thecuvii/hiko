import type { CliOptions, CliRuntime, Credentials, Profiles } from './cli-types'
import { normalizeOrigin } from './normalize-origin'
import { profileName } from './profile-name'
import { readProfiles } from './read-profiles'
import { validateOrganizationId } from './validate-organization-id'
import { validateToken } from './validate-token'

export async function resolveCredentials(runtime: CliRuntime, options: CliOptions): Promise<Credentials> {
  const name = profileName(options.profile)
  const completeEnvironment =
    runtime.env.HIKO_TOKEN !== undefined &&
    (options.url !== undefined || runtime.env.HIKO_URL !== undefined) &&
    (options.organization !== undefined || runtime.env.HIKO_ORGANIZATION_ID !== undefined)
  const saved = (
    await readProfiles(runtime.configFile).catch((error: unknown) => {
      if (!completeEnvironment) throw error
      return { profiles: {} } as Profiles
    })
  ).profiles[name]
  const url = options.url ?? runtime.env.HIKO_URL ?? saved?.origin
  const organization = options.organization ?? runtime.env.HIKO_ORGANIZATION_ID ?? saved?.organizationId
  const token = runtime.env.HIKO_TOKEN ?? saved?.token
  if (!url || !organization || token === undefined)
    throw new Error('Set a management URL, organization ID and API key, or run hiko login --token-stdin.')
  const origin = normalizeOrigin(url)
  const organizationId = validateOrganizationId(organization)
  if (
    runtime.env.HIKO_TOKEN === undefined &&
    saved &&
    (origin !== saved.origin || organizationId !== saved.organizationId)
  )
    throw new Error(
      'Saved credentials belong to another origin or organization. Use its profile, log in again, or provide HIKO_TOKEN explicitly.',
    )
  return { origin, organizationId, token: validateToken(token) }
}
