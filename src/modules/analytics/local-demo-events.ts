import type { RouteOutcome } from './route-outcome'
import type { SyntheticClick } from './synthetic-click'
import { seededRandom } from './seeded-random'
import { snapshotUtm } from './snapshot-utm'
import { syntheticLocations } from './synthetic-locations'
import { syntheticReferrers } from './synthetic-referrers'
import { weightedPick } from './weighted-pick'
import { selectLinkDestination } from '@/modules/links/select-link-destination'
import { devtoolsFixtureCatalog } from '@/modules/devtools/devtools-fixture-catalog'

const day = 86_400_000
type Catalog = ReturnType<typeof devtoolsFixtureCatalog>
type DemoLink = Catalog['links'][number]
type DailyLink = { link: DemoLink; weight: number }
let catalog: Catalog | undefined
const demoCatalog = () => (catalog ??= devtoolsFixtureCatalog())

const linkWeight = (
  { slug, trafficWeight, trafficPattern, campaign }: DemoLink,
  dayAgo: number,
  at: number,
) => {
  const seed = [...slug].reduce((value, letter) => value * 31 + letter.charCodeAt(0), 0) >>> 0
  const weekday = new Date(at).getUTCDay()
  const progress = Math.max(0, 1 - dayAgo / 60)
  const pulse = (center: number, width: number) => Math.exp(-(((dayAgo - center) / width) ** 2))
  const variation = 0.72 + seededRandom(Math.floor(at / day) + seed)() * 0.56
  let shape = 0.8 + (seed % 3 === 0 ? 0.5 * progress : seed % 3 === 1 ? 0.5 * (1 - progress) : 0.2)
  if (campaign === 'autumn-launch') shape *= dayAgo < 14 ? 1.6 : 1
  if (campaign === 'studio-notes') shape *= weekday === 2 || weekday === 4 ? 1.65 : 0.85
  if (campaign === 'design-resources') shape *= 1 + 0.55 * pulse(19, 4)
  if (campaign === 'community-events') shape *= 0.8 + 0.75 * pulse(6, 3)
  switch (trafficPattern) {
    case 'product-hunt':
      shape *= 1 + 4.5 * pulse(12, 1.5)
      break
    case 'changelog':
      shape *= weekday === 4 ? 2.5 : 0.85
      break
    case 'download':
      shape = 0.8 + 1.25 * progress + 1.25 * pulse(12, 4)
      break
    case 'ios':
      shape = 0.7 + 1.15 * progress + 1.9 * pulse(8, 3)
      break
    case 'android':
      shape = 1.4 - 0.45 * progress + 1.7 * pulse(21, 4)
      break
    case 'onboarding-mobile':
      shape = (0.75 + 0.8 * progress) * (weekday === 2 || weekday === 5 ? 2.1 : 0.8)
      break
  }
  return trafficWeight * shape * variation
}

const event = (at: number, ordinal: number, epoch: number, availableLinks: DailyLink[]): SyntheticClick => {
  const next = seededRandom(Math.floor(at / 1000) + ordinal * 7919)
  const { link } = weightedPick(availableLinks, (entry) => entry.weight, next())
  const { domain, slug, campaign } = link
  const [country, lat, lng, , city, timeZone] = weightedPick(
    syntheticLocations,
    (location) => location[3],
    next(),
  )
  const mobile = next() < (campaign === 'mobile-onboarding' ? 0.78 : 0.43)
  const device = mobile ? 'mobile' : next() < 0.035 ? 'tablet' : 'desktop'
  const os = mobile ? (next() < 0.66 ? 'iOS' : 'Android') : next() < 0.62 ? 'macOS' : 'Windows'
  const browser = os === 'iOS' ? (next() < 0.8 ? 'Safari' : 'Chrome') : next() < 0.77 ? 'Chrome' : 'Firefox'
  const source =
    link.trafficPattern === 'product-hunt'
      ? syntheticReferrers[3]
      : campaign === 'studio-notes' && next() < 0.56
        ? syntheticReferrers[4]
        : domain === 'docs' && next() < 0.42
          ? syntheticReferrers[6]
          : weightedPick(syntheticReferrers, (entry) => entry[1], next())
  const request = next()
  const expired = link.expiresInDays !== undefined && at >= epoch + link.expiresInDays * day
  const traffic: SyntheticClick['traffic'] = expired
    ? 'gate'
    : request < 0.031
      ? 'bot'
      : request < 0.046
        ? 'preview'
        : 'human'
  const route = selectLinkDestination(
    {
      destination: link.destination,
      ios: link.ios ?? null,
      android: link.android ?? null,
      geo: link.geo,
    },
    { os, country },
  )
  const outcome: RouteOutcome = expired ? 'expired' : traffic === 'preview' ? 'preview' : route.outcome
  const destination = expired || traffic === 'preview' ? null : route.url
  return {
    at,
    domainId: `demo-domain-${domain}`,
    linkId: `demo-link-${slug}`,
    visitor:
      next() < 0.2 ? `returning-${Math.floor(next() * 1800)}` : `${Math.floor(at / day)}-${ordinal % 260}`,
    traffic,
    outcome,
    country,
    lat,
    lng,
    city,
    timeZone,
    device,
    os,
    browser,
    referrer: source[0],
    ...snapshotUtm(destination),
  }
}

let cached: { day: number; events: readonly SyntheticClick[] } | undefined

// One UTC-day epoch defines every generated event and lifecycle cutoff. Exact current time is applied
// only by syntheticSelect, so process restarts cannot change a recording day's historical events.
export function localDemoEvents(now: number): readonly SyntheticClick[] {
  const today = Math.floor(now / day) * day
  if (cached?.day === today) return cached.events
  const { links, domains } = demoCatalog()
  const events: SyntheticClick[] = []
  for (let dayAgo = 90; dayAgo >= 0; dayAgo--) {
    const start = today - dayAgo * day
    const next = seededRandom(Math.floor(start / day) + 44021)
    const weekday = new Date(start).getUTCDay()
    const weekend = weekday === 0 || weekday === 6 ? 0.73 : 1
    const launch = dayAgo >= 10 && dayAgo <= 13 ? 1.9 : dayAgo < 14 ? 1.22 : 1
    const count = Math.round((720 + (90 - dayAgo) * 11) * weekend * launch * (0.88 + next() * 0.24))
    const activeDomains = new Set(
      domains
        .filter(
          (domain) =>
            domain.state === 'active' ||
            (domain.state === 'paused' && start < today - domain.pausedDaysAgo * day),
        )
        .map((domain) => domain.id),
    )
    const availableLinks = links
      .filter(
        (link) =>
          activeDomains.has(link.domain) &&
          dayAgo < link.ageDays - 1 &&
          (link.archivedDaysAgo === undefined || start < today - link.archivedDaysAgo * day),
      )
      .map((link) => ({ link, weight: linkWeight(link, dayAgo, start) }))
    for (let slot = 0; slot < day / 30_000; slot++) {
      const visit = seededRandom(start / day + slot * 47)
      if (visit() >= Math.min(0.95, count / (day / 30_000))) continue
      const at = start + slot * 30_000 + Math.floor(2000 + visit() * 18_000)
      events.push(event(at, slot, today, availableLinks))
    }
  }
  events.sort((a, b) => a.at - b.at)
  cached = { day: today, events }
  return events
}
