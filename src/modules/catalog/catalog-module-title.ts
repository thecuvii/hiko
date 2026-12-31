const acronyms = new Set(['api', 'utm'])

// Module folders read as sentence case with acronyms kept whole: "api-keys" is "API keys".
export const catalogModuleTitle = (group: string) => {
  const name = group
    .split('-')
    .map((word) => (acronyms.has(word) ? word.toUpperCase() : word))
    .join(' ')
  return `${name[0].toUpperCase()}${name.slice(1)}`
}
