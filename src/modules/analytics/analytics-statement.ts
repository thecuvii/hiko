// Expand dataset references and qualified columns, keeping user-authored SQL literals intact.
export function analyticsStatement(statement: string, dataset: string) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(dataset)) throw new Error('Invalid analytics dataset')
  let result = ''
  let quoted = false
  let tables = 0
  for (let index = 0; index < statement.length; index++) {
    const character = statement[index]
    if (quoted && (character === '\\' || (character === "'" && statement[index + 1] === "'"))) {
      result += character + (statement[++index] ?? '')
      continue
    }
    if (character === "'") quoted = !quoted
    if (!quoted && statement.startsWith('{table}', index)) {
      const source = /\bFROM\s+$/i.test(result)
      if (!source && statement[index + '{table}'.length] !== '.')
        throw new Error('Invalid analytics table token')
      result += dataset
      index += '{table}'.length - 1
      if (source) tables++
    } else result += character
  }
  if (quoted || tables !== 1) throw new Error('Invalid analytics statement')
  return result
}
