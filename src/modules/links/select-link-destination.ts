export type LinkDestinationConfig = {
  destination: string
  ios: string | null
  android: string | null
  geo: Record<string, string>
}

export type LinkDestinationMatch = {
  url: string
  outcome: 'ios' | 'android' | `geo:${string}` | 'default'
}

// Device destinations take priority over countries; a country match takes priority over the default.
export function selectLinkDestination(
  link: LinkDestinationConfig,
  visitor: { os: string; country: string },
): LinkDestinationMatch {
  if (visitor.os === 'iOS' && link.ios) return { url: link.ios, outcome: 'ios' }
  if (visitor.os === 'Android' && link.android) return { url: link.android, outcome: 'android' }
  return Object.hasOwn(link.geo, visitor.country)
    ? { url: link.geo[visitor.country], outcome: `geo:${visitor.country}` }
    : { url: link.destination, outcome: 'default' }
}
