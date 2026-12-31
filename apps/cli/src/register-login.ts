import type { CAC } from 'cac'
import type { CliOptions, CliRuntime } from './cli-types'
import { createApiClient } from './create-api-client'
import { normalizeOrigin } from './normalize-origin'
import { profileName } from './profile-name'
import { readBoundedInput } from './read-bounded-input'
import { readProfiles } from './read-profiles'
import { saveProfile } from './save-profile'
import { validateOrganizationId } from './validate-organization-id'
import { validateToken } from './validate-token'

export function registerLogin(cli: CAC, runtime: CliRuntime): void {
  cli
    .command('login', 'Validate an API key and save a profile')
    .option('--token-stdin', 'Read an API key from standard input')
    .action(async (options: CliOptions & { tokenStdin?: boolean }) => {
      if (!options.tokenStdin || runtime.stdin.isTTY)
        throw new Error(
          'Pipe an API key to login --token-stdin. API keys are never accepted as command-line arguments.',
        )
      const name = profileName(options.profile)
      const saved = (await readProfiles(runtime.configFile)).profiles[name]
      const url = options.url ?? runtime.env.HIKO_URL ?? saved?.origin
      const organization = options.organization ?? runtime.env.HIKO_ORGANIZATION_ID ?? saved?.organizationId
      if (!url || !organization)
        throw new Error('Provide --url and --organization, or set HIKO_URL and HIKO_ORGANIZATION_ID.')
      const credentials = {
        origin: normalizeOrigin(url),
        organizationId: validateOrganizationId(organization),
        token: validateToken(await readBoundedInput(runtime.stdin, 16_384)),
      }
      const identity = await createApiClient(credentials, runtime.fetch)('whoami', {})
      if ((identity as { organizationId: string }).organizationId !== credentials.organizationId)
        throw new Error('Hiko returned an identity for another organization. Credentials were not saved.')
      await saveProfile(runtime.configFile, name, credentials)
      runtime.stderr.write(`Saved profile ${name}.\n`)
      if (runtime.env.HIKO_TOKEN !== undefined)
        runtime.stderr.write('HIKO_TOKEN overrides saved credentials until unset.\n')
    })
}
