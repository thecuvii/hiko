import { routeOutcomeLabel } from './route-outcome-label'

const rules = new Set(['preview', 'password', 'expired', 'ios', 'android'])
const devices = new Set(['ios', 'android'])

// How a route branch reads when something other than the default destination served a click: a device or
// country rule, a social preview, the password or expired page. Device rules name themselves as rules, as
// country rules do, so "Android rule" never reads as the visitor's system. Null for the default destination
// and for visits recorded before routes were tracked.
export const routeRuleLabel = (value: string) =>
  devices.has(value)
    ? `${routeOutcomeLabel(value)} rule`
    : rules.has(value) || value.startsWith('geo:')
      ? routeOutcomeLabel(value)
      : null
