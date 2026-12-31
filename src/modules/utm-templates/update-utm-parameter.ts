import type { UtmField } from './utm-fields'

// Sets one UTM parameter where it first appears, drops its repeats and leaves the rest of the URL intact.
// A blank value removes the parameter. Callers pass a destination they have already validated.
export function updateUtmParameter(destination: string, field: UtmField, value: string) {
  const name = `utm_${field}`
  const hash = destination.indexOf('#')
  const fragment = hash === -1 ? '' : destination.slice(hash)
  const head = hash === -1 ? destination : destination.slice(0, hash)
  const question = head.indexOf('?')
  const base = question === -1 ? head : head.slice(0, question)
  const segments = question === -1 ? [] : head.slice(question + 1).split('&')
  // The leading '&' keeps URLSearchParams from stripping a '?' that belongs to the key.
  const matches = (segment: string) => new URLSearchParams(`&${segment}`).has(name)
  const first = segments.findIndex(matches)
  const replacement = value ? [new URLSearchParams({ [name]: value }).toString()] : []
  const next = segments.flatMap((segment, index) =>
    index === first ? replacement : matches(segment) ? [] : [segment],
  )
  if (first === -1) next.push(...replacement)
  return base + (next.length ? `?${next.join('&')}` : '') + fragment
}
