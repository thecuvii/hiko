export type UtmSnapshot = {
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmTerm: string
  utmContent: string
}

// Only the final redirect's five bounded values cross the analytics boundary, never its URL.
// Prefix actual values so campaign names cannot collide with missing-data states.
export function snapshotUtm(destination: string | null): UtmSnapshot {
  const query = destination === null ? null : new URL(destination).searchParams
  const value = (name: string) => {
    if (!query) return 'not-redirected'
    // The first occurrence wins. Keep case and internal whitespace; discard control bytes and edge space.
    const text = Array.from(query.get(name) ?? '')
      .filter((character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127)
      .join('')
      .trim()
    if (!text) return 'none'
    // Do not merge unrelated long values by truncating them to the same prefix.
    if (new TextEncoder().encode(text).byteLength > 200) return 'over-limit'
    return `v:${text}`
  }
  return {
    utmSource: value('utm_source'),
    utmMedium: value('utm_medium'),
    utmCampaign: value('utm_campaign'),
    utmTerm: value('utm_term'),
    utmContent: value('utm_content'),
  }
}
