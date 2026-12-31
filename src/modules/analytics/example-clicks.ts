import type { RouteOutcome } from './route-outcome'
import type { SyntheticClick } from './synthetic-click'
import { seededRandom } from './seeded-random'
import { snapshotUtm } from './snapshot-utm'
import { syntheticLocations } from './synthetic-locations'
import { syntheticReferrers } from './synthetic-referrers'
import { weightedPick } from './weighted-pick'
import { selectLinkDestination } from '@/modules/links/select-link-destination'

export type ExampleTrafficLink = {
  id: string
  domainId: string
  slug: string
  destination: string
  ios: string | null
  android: string | null
  geo: Record<string, string>
  passwordProtected: boolean
  preview: boolean
  createdAt: number
  archivedAt: number | null
  expiresAt: number | null
}

const day = 86_400_000
const slot = 30_000
const slots = day / slot
// Average visits per day for each unit of link weight.
const scale = 2.2
const mail = syntheticReferrers.find(([host]) => host === 'mail.google.com')!

// A link's share of a day's traffic: a base and trend picked from its slug, a burst after it is created,
// quieter weekends and much less once it expires.
const weight = (link: ExampleTrafficLink, seed: number, start: number) => {
  const age = (start - link.createdAt) / day
  const progress = Math.min(1, Math.max(0, age / 60))
  const trend = [0.5 + 1.1 * progress, 1.5 - 0.9 * progress, 1, 0.8 + 0.4 * Math.sin(age / 5)][seed % 4]
  const burst = 2.4 * Math.exp(-Math.max(0, age) / 4)
  const weekday = new Date(start).getUTCDay()
  const weekend = weekday === 0 || weekday === 6 ? 0.68 : 1
  const noise = 0.75 + seededRandom(Math.floor(start / day) + seed)() * 0.5
  const expired = link.expiresAt !== null && start >= link.expiresAt ? 0.2 : 1
  return (3 + (seed % 12)) * (trend + burst) * weekend * noise * expired
}

const click = (link: ExampleTrafficLink, at: number, ordinal: number, next: () => number): SyntheticClick => {
  const [country, lat, lng, , city, timeZone] = weightedPick(syntheticLocations, (entry) => entry[3], next())
  const mobile = next() < (link.ios || link.android ? 0.76 : 0.42)
  const device = mobile ? 'mobile' : next() < 0.035 ? 'tablet' : 'desktop'
  const os = mobile ? (next() < 0.62 ? 'iOS' : 'Android') : next() < 0.6 ? 'macOS' : 'Windows'
  const browser = os === 'iOS' ? (next() < 0.8 ? 'Safari' : 'Chrome') : next() < 0.75 ? 'Chrome' : 'Firefox'
  const email = new URL(link.destination).searchParams.get('utm_medium') === 'email'
  const referrer =
    email && next() < 0.6 ? mail[0] : weightedPick(syntheticReferrers, (entry) => entry[1], next())[0]
  const request = next()
  const expired = link.expiresAt !== null && at >= link.expiresAt
  const locked = link.passwordProtected && request < 0.28
  const crawler = link.preview && !link.passwordProtected && request > 0.93
  const route = selectLinkDestination(link, { os, country })
  const outcome: RouteOutcome = expired
    ? 'expired'
    : locked
      ? 'password'
      : crawler
        ? 'preview'
        : route.outcome
  const traffic: SyntheticClick['traffic'] =
    expired || locked ? 'gate' : crawler ? 'preview' : request > 0.9 && request < 0.93 ? 'bot' : 'human'
  return {
    at,
    domainId: link.domainId,
    linkId: link.id,
    visitor:
      next() < 0.22 ? `returning-${Math.floor(next() * 700)}` : `${Math.floor(at / day)}-${ordinal % 400}`,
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
    referrer,
    ...snapshotUtm(traffic === 'human' || traffic === 'bot' ? route.url : null),
  }
}

let cached: { key: string; clicks: readonly SyntheticClick[] } | undefined

// Invented visits to example links over the retained 90 days. Each half-minute slot holds at most one visit,
// busiest in the European and American afternoon, and is fixed by its UTC day, so reloading never changes
// history.
export function exampleClicks(links: readonly ExampleTrafficLink[], now: number): readonly SyntheticClick[] {
  const today = Math.floor(now / day) * day
  const key = JSON.stringify([today, links])
  if (cached?.key === key) return cached.clicks
  const seeds = new Map(
    links.map((link) => [
      link.id,
      [...link.slug].reduce((value, letter) => value * 31 + letter.charCodeAt(0), 7) >>> 0,
    ]),
  )
  const clicks: SyntheticClick[] = []
  for (let dayAgo = 90; dayAgo >= 0; dayAgo--) {
    const start = today - dayAgo * day
    const open = links
      .filter((link) => link.createdAt < start + day && (link.archivedAt === null || link.archivedAt > start))
      .map((link) => ({ link, weight: weight(link, seeds.get(link.id)!, start) }))
    const total = open.reduce((sum, entry) => sum + entry.weight, 0) * scale
    if (!total) continue
    for (let index = 0; index < slots; index++) {
      const next = seededRandom(start / slot + index * 7919)
      const hour = (index * slot) / 3_600_000
      const rhythm = 1 + 0.65 * Math.cos(((hour - 16) / 24) * 2 * Math.PI)
      if (next() >= Math.min(0.95, (total / slots) * rhythm)) continue
      const at = start + index * slot + Math.floor(2000 + next() * 18_000)
      const { link } = weightedPick(open, (entry) => entry.weight, next())
      if (at < link.createdAt || (link.archivedAt !== null && at >= link.archivedAt)) continue
      clicks.push(click(link, at, index, next))
    }
  }
  cached = { key, clicks }
  return clicks
}
