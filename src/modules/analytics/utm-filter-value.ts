// Shared by URL search parsing and the server schema. Values are already normalized event snapshots.
export function utmFilterValue(value: unknown): value is string {
  if (typeof value !== 'string') return false
  if (['none', 'uncollected', 'not-redirected', 'over-limit'].includes(value)) return true
  if (!value.startsWith('v:')) return false
  const text = value.slice(2)
  return (
    text.length > 0 &&
    text === text.trim() &&
    !Array.from(text).some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127) &&
    new TextEncoder().encode(text).byteLength <= 200
  )
}
