import { cac } from 'cac'
import type { CliRuntime } from './cli-types'
import { createCliRuntime } from './create-cli-runtime'
import { parseArguments } from './parse-arguments'
import { registerAnalytics } from './register-analytics'
import { registerDomains } from './register-domains'
import { registerLinks } from './register-links'
import { registerLogin } from './register-login'
import { registerLogout } from './register-logout'
import { registerWhoami } from './register-whoami'
import { safeTerminalText } from './safe-terminal-text'

export async function runCli(argv: string[], overrides: Partial<CliRuntime> = {}): Promise<number> {
  const runtime = createCliRuntime(overrides)
  const cli = cac('hiko')
  cli.option('--profile <name>', 'Saved profile name, default default')
  cli.option('--url <origin>', 'Management origin; overrides HIKO_URL and saved config')
  cli.option('--organization <id>', 'Organization ID; overrides HIKO_ORGANIZATION_ID and saved config')
  cli.option('--json', 'Print response data as compact JSON')
  registerLogin(cli, runtime)
  registerLogout(cli, runtime)
  registerWhoami(cli, runtime)
  registerLinks(cli, runtime)
  registerDomains(cli, runtime)
  registerAnalytics(cli, runtime)
  cli.help((sections) => {
    if (cli.matchedCommand?.name === 'links')
      sections.push({
        title: 'Update version',
        body: '  --version <number>  Required current link version for links update',
      })
    return sections
  })
  cli.version('0.1.0')
  try {
    if (!parseArguments(cli, argv)) return 0
    if (!cli.matchedCommand) {
      if (cli.args.length) throw new Error('Unknown command. Run hiko --help.')
      cli.outputHelp()
      return 0
    }
    if (cli.args.length > cli.matchedCommand.args.length)
      throw new Error('Too many positional arguments. Run the command with --help.')
    await cli.runMatchedCommand()
    return 0
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The Hiko command failed.'
    runtime.stderr.write(`Error: ${safeTerminalText(message)}\n`)
    return 1
  }
}
