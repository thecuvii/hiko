import type { CAC } from 'cac'
import type { CliOptions, CliRuntime } from './cli-types'
import { profileName } from './profile-name'
import { removeProfile } from './remove-profile'

export function registerLogout(cli: CAC, runtime: CliRuntime): void {
  cli
    .command('logout', 'Remove a local profile; the API key stays valid')
    .action(async (options: CliOptions) => {
      const name = profileName(options.profile)
      await removeProfile(runtime.configFile, name)
      runtime.stderr.write(
        `Removed local profile ${name}. The API key remains valid; revoke it in Hiko settings when needed.\n`,
      )
      if (runtime.env.HIKO_TOKEN !== undefined)
        runtime.stderr.write('Unset HIKO_TOKEN separately to remove the environment override.\n')
    })
}
