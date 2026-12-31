import { utmFields, type UtmField } from './utm-fields'

const parameterNames = new Set(utmFields.map(({ name }) => `utm_${name}`))

// A match identifies equal current values, not whether a template was applied to the URL.
export function matchUtmTemplates<T extends Record<UtmField, string>>(
  entries: readonly { name: string; value: string }[],
  templates: readonly T[],
): T[] {
  const values = new Map<string, string>()
  for (const entry of entries) {
    if (!parameterNames.has(entry.name) || values.has(entry.name)) return []
    values.set(entry.name, entry.value)
  }

  return templates.filter(
    (template) =>
      utmFields.some(({ name }) => template[name] !== '') &&
      utmFields.every(({ name }) => {
        const parameter = `utm_${name}`
        return template[name] === ''
          ? !values.has(parameter)
          : values.has(parameter) && values.get(parameter) === template[name]
      }),
  )
}
