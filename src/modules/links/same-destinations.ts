import type { LinkRecord } from './link.schema'

type Destinations = Pick<LinkRecord, 'destination' | 'ios' | 'android' | 'geo'>

// Whether two versions of a link send visitors to the same places, so an earlier health check still applies.
export const sameDestinations = (a: Destinations, b: Destinations) =>
  a.destination === b.destination &&
  a.ios === b.ios &&
  a.android === b.android &&
  JSON.stringify(a.geo) === JSON.stringify(b.geo)
