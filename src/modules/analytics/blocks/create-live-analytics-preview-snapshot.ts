import { dimensionLabel } from '@/modules/analytics/dimension-label'
import { liveAnalyticsDefaultMinutes, liveAnalyticsPeriod } from '@/modules/analytics/live-analytics-period'
import type { LiveAnalyticsMinutes } from '@/modules/analytics/live-analytics-period'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'

type Observation = {
  ageSeconds: number
  country: string
  lat: number
  lng: number
  linkId: string
  link: string
  faviconSrc?: string | null
  device: 'desktop' | 'mobile'
  referrer: string
  referrerFaviconSrc?: string | null
  weight?: number
}

function addCount<Key>(counts: Map<Key, number>, key: Key, weight: number) {
  counts.set(key, (counts.get(key) ?? 0) + weight)
}

function ranking(counts: Map<string, number>, label: (value: string) => string) {
  return [...counts]
    .map(([value, visits]) => ({ value, visits, label: label(value) }))
    .sort((a, b) => b.visits - a.visits || a.value.localeCompare(b.value))
    .slice(0, 8)
}

// Every preview view derives from the same fixed observations, with no generated arrivals or replay.
export function createLiveAnalyticsPreviewSnapshot(
  now: number,
  observations: readonly Observation[],
  sampled = false,
  minutes: LiveAnalyticsMinutes = liveAnalyticsDefaultMinutes,
): LiveAnalyticsResult {
  const minute = 60_000
  const end = Math.floor(now / 30_000) * 30_000
  const window = { start: end - minutes * minute, end, minutes }
  const bucketMinutes = liveAnalyticsPeriod(minutes).bucketMinutes
  const bucketSize = bucketMinutes * minute
  const recentStart = end - 5 * minute
  const records = observations
    .map((observation, index) => ({
      ...observation,
      id: `demo-${index}-${observation.country}-${observation.linkId}`,
      at: end - observation.ageSeconds * 1000,
      weight: observation.weight ?? 1,
    }))
    .filter((record) => record.at >= window.start && record.at < end)
  const byBucket = new Map<number, number>()
  const byRecentMinute = new Map<number, number>()
  const byCountry = new Map<string, number>()
  const byLink = new Map<string, number>()
  const byReferrer = new Map<string, number>()
  const byLocation = new Map<
    string,
    {
      lat: number
      lng: number
      country: string
      visits: number
      latestEventAt: number
      clicksLast5Minutes: number
    }
  >()
  const linkLabels = new Map<string, string>()
  for (const record of records) {
    addCount(byBucket, Math.floor(record.at / bucketSize) * bucketSize, record.weight)
    if (record.at >= recentStart)
      addCount(byRecentMinute, Math.floor(record.at / minute) * minute, record.weight)
    addCount(byCountry, record.country, record.weight)
    addCount(byLink, record.linkId, record.weight)
    addCount(byReferrer, record.referrer, record.weight)
    linkLabels.set(record.linkId, record.link)
    const key = `${record.country}:${record.lat}:${record.lng}`
    const location = byLocation.get(key) ?? {
      lat: record.lat,
      lng: record.lng,
      country: record.country,
      visits: 0,
      latestEventAt: 0,
      clicksLast5Minutes: 0,
    }
    location.visits += record.weight
    location.latestEventAt = Math.max(location.latestEventAt, record.at)
    if (record.at >= recentStart) location.clicksLast5Minutes += record.weight
    byLocation.set(key, location)
  }
  const total = records.reduce((sum, record) => sum + record.weight, 0)
  const last5 = records
    .filter((record) => record.at >= recentStart)
    .reduce((sum, record) => sum + record.weight, 0)
  const recent = [...records]
    .sort((a, b) => b.at - a.at)
    .slice(0, 20)
    .map((record) => ({
      id: record.id,
      at: record.at,
      linkId: record.linkId,
      link: record.link,
      faviconSrc: record.faviconSrc ?? null,
      country: record.country,
      countryLabel: dimensionLabel('country', record.country),
      device: dimensionLabel('device', record.device),
      referrer: dimensionLabel('referrer', record.referrer),
      referrerFaviconSrc: record.referrerFaviconSrc ?? null,
    }))
  const series = (start: number, size: number, counts: Map<number, number>) => {
    const first = Math.floor(start / size) * size
    return Array.from({ length: Math.ceil((end - first) / size) }, (_, index) => {
      const at = first + index * size
      return { at, clicks: counts.get(at) ?? 0 }
    })
  }
  return {
    available: true,
    sampled,
    generatedAt: now,
    latestEventAt: recent[0]?.at ?? null,
    window,
    bucketMinutes,
    totals: {
      clicks: total,
      clicksLast5Minutes: last5,
      clicksPerMinute: last5 / 5,
      activeCountries: byCountry.size,
      activeLinks: byLink.size,
    },
    series: series(window.start, bucketSize, byBucket),
    recentSeries: series(recentStart, minute, byRecentMinute),
    countries: ranking(byCountry, (country) => dimensionLabel('country', country)),
    links: ranking(byLink, (linkId) => linkLabels.get(linkId) ?? linkId),
    referrers: ranking(byReferrer, (referrer) => dimensionLabel('referrer', referrer)),
    points: [...byLocation.values()],
    recent,
  }
}
