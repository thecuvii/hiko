import { directReferrer } from '@/modules/analytics/referrer-host'
import type { LiveAnalyticsMinutes } from '@/modules/analytics/live-analytics-period'
import { createLiveAnalyticsPreviewSnapshot } from './create-live-analytics-preview-snapshot'

type Scenario = 'recent' | 'older' | 'volume' | 'focus' | 'edges'
type Observation = Parameters<typeof createLiveAnalyticsPreviewSnapshot>[1][number]

function observation(
  ageSeconds: number,
  country: string,
  lat: number,
  lng: number,
  link: 'launch' | 'guide' | 'event',
  weight = 1,
): Observation {
  return {
    ageSeconds,
    country,
    lat,
    lng,
    linkId: `demo-link-${link}`,
    link: `go.example.com/${link}`,
    faviconSrc: null,
    device: 'desktop',
    referrer: directReferrer,
    referrerFaviconSrc: null,
    weight,
  }
}

const observations: Record<Scenario, readonly Observation[]> = {
  recent: [observation(20, 'US', 38, -122, 'launch')],
  older: [observation(2 * 86_400, 'US', 38, -122, 'launch')],
  volume: [
    observation(20, 'US', 38, -122, 'launch', 1),
    observation(2 * 86_400, 'GB', 52, 0, 'guide', 9),
    observation(5 * 86_400, 'JP', 36, 140, 'event', 36),
  ],
  focus: [
    observation(20, 'US', 38, -122, 'launch'),
    observation(340, 'GB', 52, 0, 'guide'),
    observation(920, 'JP', 36, 140, 'event'),
    observation(1600, 'SG', 1, 104, 'launch'),
  ],
  edges: [
    observation(20, 'NO', 78, 15, 'launch'),
    observation(180, 'RU', 66, 179, 'guide'),
    observation(600, 'NZ', -45, 178, 'event'),
    observation(1200, 'AR', -55, -68, 'launch'),
  ],
}

// Reuse the same derivation as the quiet preview; no clocks or generated event arrivals.
export function createLiveAnalyticsIndicatorSnapshot(
  now: number,
  scenario: Scenario,
  minutes?: LiveAnalyticsMinutes,
) {
  return createLiveAnalyticsPreviewSnapshot(now, observations[scenario], scenario === 'volume', minutes)
}
