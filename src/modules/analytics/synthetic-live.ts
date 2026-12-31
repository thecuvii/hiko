import type { AnalyticsFilter } from './analytics.schema'
import type { LiveAnalyticsFilter } from './live-analytics.schema'
import type { LiveAnalyticsSnapshot } from './live-analytics-snapshot'
import { liveAnalyticsPeriod } from './live-analytics-period'
import type { SyntheticClick } from './synthetic-click'
import { syntheticCounts } from './synthetic-counts'
import { syntheticSelect } from './synthetic-select'

const minute = 60_000
const series = (events: readonly SyntheticClick[], start: number, end: number, bucketMinutes: number) => {
  const size = bucketMinutes * minute
  const first = Math.floor(start / size) * size
  const counts = new Map<number, number>()
  for (const event of events) {
    const at = Math.floor(event.at / size) * size
    counts.set(at, (counts.get(at) ?? 0) + 1)
  }
  return Array.from({ length: Math.ceil((end - first) / size) }, (_, index) => {
    const at = first + index * size
    return { at, clicks: counts.get(at) ?? 0 }
  })
}

export function syntheticLive(
  clicks: readonly SyntheticClick[],
  filter: LiveAnalyticsFilter,
  window: LiveAnalyticsSnapshot['window'],
  now: number,
): LiveAnalyticsSnapshot {
  const selection: AnalyticsFilter = {
    range: '90d',
    tz: 'UTC',
    domainId: filter.domainId,
    linkId: filter.linkId,
  }
  const current = syntheticSelect(clicks, selection, window, now, 'human')
  const recentStart = window.end - 5 * minute
  // Every supported history period contains the last five minutes, with the same human and scope filters.
  const recent = current.filter((event) => event.at >= recentStart)
  const { bucketMinutes } = liveAnalyticsPeriod(window.minutes)
  const points = new Map<string, LiveAnalyticsSnapshot['points'][number]>()
  for (const event of current) {
    const key = `${event.lat}:${event.lng}:${event.country}`
    const point = points.get(key) ?? {
      lat: event.lat,
      lng: event.lng,
      country: event.country,
      visits: 0,
      latestEventAt: 0,
      clicksLast5Minutes: 0,
    }
    point.visits++
    point.latestEventAt = Math.max(point.latestEventAt, event.at)
    if (event.at >= recentStart) point.clicksLast5Minutes++
    points.set(key, point)
  }
  return {
    available: true,
    sampled: false,
    generatedAt: now,
    latestEventAt: current.length ? current[current.length - 1].at : null,
    window,
    bucketMinutes,
    totals: {
      clicks: current.length,
      clicksLast5Minutes: recent.length,
      clicksPerMinute: recent.length / 5,
      activeCountries: new Set(current.map((event) => event.country)).size,
      activeLinks: new Set(current.map((event) => event.linkId)).size,
    },
    series: series(current, window.start, window.end, bucketMinutes),
    recentSeries: series(recent, recentStart, window.end, 1),
    countries: syntheticCounts(current, 'country', 8),
    links: syntheticCounts(current, 'linkId', 8),
    referrers: syntheticCounts(current, 'referrer', 8),
    points: [...points.values()].sort(
      (a, b) => b.clicksLast5Minutes - a.clicksLast5Minutes || b.visits - a.visits,
    ),
    recent: current
      .slice(-20)
      .reverse()
      .map(({ at, linkId, country, device, referrer }) => ({
        // Generators emit at most one event per half-minute slot, so every fingerprint has ordinal zero.
        id: `${JSON.stringify([at, linkId, country, device, referrer])}:0`,
        at,
        linkId,
        country,
        device,
        referrer,
      })),
  }
}
