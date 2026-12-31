import type { UrlDisplayParts, UrlQueryEntry, UrlQueryRule } from './url-display.types'

// The URL parser drops or rewrites these, so the authored text would stop matching the URL it names.
const unsafe = /[\s\p{Cc}\\]/u

// Validate the address, but split its authored text so display never normalizes the URL. Grouped parameters
// leave the address; the rest keep their order and encoding. Null unless the value is an absolute http(s) URL.
export function parseUrlDisplay(value: string, queryRules: readonly UrlQueryRule[]): UrlDisplayParts | null {
  const scheme = /^https?:\/\/(?=[^/?#])/i.exec(value)?.[0]
  if (!scheme || unsafe.test(value) || !URL.canParse(value)) return null

  const authored = value.slice(scheme.length)
  const hashIndex = authored.indexOf('#')
  const hash = hashIndex === -1 ? '' : authored.slice(hashIndex)
  const beforeHash = hashIndex === -1 ? authored : authored.slice(0, hashIndex)
  const queryIndex = beforeHash.indexOf('?')
  const path = queryIndex === -1 ? beforeHash : beforeHash.slice(0, queryIndex)
  const segments = queryIndex === -1 ? [] : beforeHash.slice(queryIndex + 1).split('&')

  const remaining: string[] = []
  const groups: { id: string; entries: UrlQueryEntry[] }[] = queryRules.map(({ id }) => ({ id, entries: [] }))
  segments.forEach((raw) => {
    // An empty segment, such as a trailing &, carries nothing to show.
    if (raw === '') return
    const [name = '', entryValue = ''] = new URLSearchParams(`?${raw}`).entries().next().value ?? []
    const ruleIndex = queryRules.findIndex((rule) => rule.match(name))
    if (ruleIndex === -1) remaining.push(raw)
    else groups[ruleIndex].entries.push({ name, value: entryValue })
  })

  const query = remaining.length > 0 ? `?${remaining.join('&')}` : ''
  return {
    address: (query || hash ? path : path.replace(/^([^/?#]+)\/$/, '$1')) + query + hash,
    groups: groups.filter(({ entries }) => entries.length > 0),
  }
}
