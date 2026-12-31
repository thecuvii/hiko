import { Effect } from 'effect'
import { Analytics } from './analytics.service.server'

const quiet = Array.from({ length: 30 }, () => 0)

// Visits in the last 30 days and per day in the time zone for these links, picked from the organization's
// cached series.
export const linkClicks = (org: string, ids: readonly string[], timeZone: string) =>
  Effect.flatMap(Analytics, (analytics) => analytics.daily(org, timeZone)).pipe(
    Effect.map(
      (series) =>
        series &&
        ids.map((id) => {
          const daily = series[id] ?? quiet
          return { id, clicks: daily.reduce((sum, visits) => sum + visits, 0), daily }
        }),
    ),
  )
