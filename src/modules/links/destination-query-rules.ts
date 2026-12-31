import type { UrlQueryRule } from '@/components/ui/url-display/url-display.types'

// Destination displays collapse campaign details; the URL stored and opened remains complete.
export const destinationQueryRules = [
  { id: 'utm', match: (name) => name.startsWith('utm_') },
] as const satisfies readonly UrlQueryRule[]
