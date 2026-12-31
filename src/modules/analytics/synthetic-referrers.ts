import { directReferrer } from './referrer-host'

// Referrer hosts of invented visits with their weights.
export const syntheticReferrers = [
  ['chatgpt.com', 24],
  [directReferrer, 21],
  ['linkedin.com', 16],
  ['producthunt.com', 12],
  ['mail.google.com', 12],
  ['x.com', 8],
  ['github.com', 5],
  ['news.ycombinator.com', 2],
] as const
