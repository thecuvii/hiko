import { parseArgs, type ParseArgsOptionsConfig } from 'node:util'
import type { CAC } from 'cac'

// Read strings directly: CAC's default parser can coerce IDs and text such as 00123 or 1e4.
export function parseArguments(cli: CAC, argv: string[]): boolean {
  const declaredNames = (option: CAC['globalCommand']['options'][number]): string[] => [
    ...option.names,
    ...option.rawName
      .replace(/[<[].*$/, '')
      .split(',')
      .map((name) => name.trim().replace(/^--?/, '')),
  ]
  const declarations = new Map<string, CAC['globalCommand']['options'][number]>()
  const nativeOptions: ParseArgsOptionsConfig = {}
  for (const command of [cli.globalCommand, ...cli.commands]) {
    for (const option of command.options) {
      for (const name of declaredNames(option)) {
        declarations.set(name, option)
        nativeOptions[name] = { type: option.isBoolean ? 'boolean' : 'string', multiple: true }
      }
    }
  }
  const parsed = parseArgs({
    args: argv.slice(argv[2] === '--' ? 3 : 2),
    options: nativeOptions,
    allowPositionals: true,
    allowNegative: true,
    strict: false,
    tokens: true,
  })
  const selectedCommand = cli.commands.find((command) => command.name === parsed.positionals[0])
  const activeDeclarations = new Map<string, CAC['globalCommand']['options'][number]>()
  for (const option of [...cli.globalCommand.options, ...(selectedCommand?.options ?? [])]) {
    for (const name of declaredNames(option)) activeDeclarations.set(name, option)
  }
  const values = new Map<string, string | string[] | boolean>()
  const positionals: string[] = []
  for (const token of parsed.tokens) {
    if (token.kind === 'positional') {
      positionals.push(token.value)
      continue
    }
    if (token.kind !== 'option') continue
    const declaration = activeDeclarations.get(token.name) ?? declarations.get(token.name)
    const name = declaration?.name ?? token.name
    let value: string | boolean = token.value ?? !token.rawName.startsWith('--no-')
    if (declaration?.isBoolean) {
      if (token.rawName.startsWith('--no-') && token.value !== undefined)
        throw new Error('Negative boolean flags do not accept a value.')
      if (value === 'true' || value === 'false') value = value === 'true'
      if (typeof value !== 'boolean') throw new Error('Boolean flags require true or false.')
    } else if (declaration && (typeof value !== 'string' || (!token.inlineValue && value.startsWith('-')))) {
      throw new Error('A text option requires a value. Use --option=-value for text beginning with a dash.')
    }
    const previous = values.get(name)
    if (previous !== undefined) {
      if (name !== 'tags' || typeof value !== 'string' || typeof previous === 'boolean')
        throw new Error('Provide each option once; only --tags may repeat.')
      values.set(name, [...(Array.isArray(previous) ? previous : [String(previous)]), value])
    } else values.set(name, value)
  }
  cli.parse([...argv.slice(0, 2), ...positionals.slice(0, 1)], { run: false })
  cli.rawArgs = argv
  cli.args = cli.matchedCommand ? positionals.slice(1) : positionals
  cli.options = Object.assign(Object.create(null), { '--': [] })
  const activeOptions = [...cli.globalCommand.options, ...(cli.matchedCommand?.options ?? [])]
  for (const option of activeOptions) {
    if (option.config.default !== undefined)
      for (const name of option.names) cli.options[name] = option.config.default
  }
  for (const [name, value] of values) {
    const declaration = activeDeclarations.get(name) ?? declarations.get(name)
    for (const alias of declaration?.names ?? [name]) cli.options[alias] = value
  }
  const allowedNames = new Set(activeOptions.flatMap(declaredNames))
  for (const token of parsed.tokens) {
    if (token.kind === 'option' && !allowedNames.has(token.name))
      throw new Error('Unknown option. Run the command with --help for supported options.')
  }
  if (cli.options.help) {
    cli.outputHelp()
    return false
  }
  if (cli.options.version && !cli.matchedCommand) {
    cli.outputVersion()
    return false
  }
  return true
}
