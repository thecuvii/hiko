import type { LinkRecord } from './link.schema'

// Whether a link can send visitors anywhere besides its default destination.
export const hasRuleDestinations = (link: Pick<LinkRecord, 'ios' | 'android' | 'geo'>) =>
  Boolean(link.ios || link.android || Object.keys(link.geo).length)
