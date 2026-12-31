import alpha2To3 from 'countries-list/minimal/countries.2to3.min.json'

// AC and TA are exceptional reservations that request.cf.country reports as SH.
const untargetable = new Set(['AC', 'TA'])

// ISO 3166-1 alpha-2 countries plus Kosovo (XK), matching request.cf.country.
export const countryCodes = Object.keys(alpha2To3).filter((code) => !untargetable.has(code))
