// Country, whole-degree latitude and longitude, weight, city and time zone of invented visits. Whole degrees
// follow the production coordinate contract.
export const syntheticLocations = [
  ['US', 38, -122, 22, 'San Francisco', 'America/Los_Angeles'],
  ['US', 41, -74, 13, 'New York', 'America/New_York'],
  ['GB', 51, 0, 10, 'London', 'Europe/London'],
  ['DE', 52, 13, 9, 'Berlin', 'Europe/Berlin'],
  ['JP', 36, 140, 8, 'Tokyo', 'Asia/Tokyo'],
  ['CA', 44, -79, 7, 'Toronto', 'America/Toronto'],
  ['FR', 49, 2, 6, 'Paris', 'Europe/Paris'],
  ['NL', 52, 5, 5, 'Amsterdam', 'Europe/Amsterdam'],
  ['AU', -34, 151, 5, 'Sydney', 'Australia/Sydney'],
  ['SG', 1, 104, 4, 'Singapore', 'Asia/Singapore'],
  ['IN', 13, 78, 4, 'Bengaluru', 'Asia/Kolkata'],
  ['BR', -24, -47, 3, 'São Paulo', 'America/Sao_Paulo'],
  ['KR', 38, 127, 2, 'Seoul', 'Asia/Seoul'],
  ['SE', 59, 18, 2, 'Stockholm', 'Europe/Stockholm'],
  ['ES', 41, 2, 2, 'Barcelona', 'Europe/Madrid'],
] as const
