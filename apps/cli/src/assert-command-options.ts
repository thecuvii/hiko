import type { CliOptions } from './cli-types'

export function assertCommandOptions(options: CliOptions & Record<string, unknown>, allowed: string[]): void {
  const names = new Set(['--', 'profile', 'url', 'organization', 'json', ...allowed])
  for (const key of Object.keys(options)) {
    const name = key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
    if (!names.has(name)) throw new Error('An option does not apply to this action. Run hiko links --help.')
  }
}
