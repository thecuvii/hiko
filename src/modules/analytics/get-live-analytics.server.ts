import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { shortLabel } from '@/modules/links/short-label'
import { destinationHost } from '@/modules/links/destination-host'
import { faviconSrc } from '@/modules/links/favicon-src'
import { Analytics } from './analytics.service.server'
import { deletedLinkLabel } from './deleted-link-label'
import { dimensionLabel } from './dimension-label'
import type { LiveAnalyticsFilter } from './live-analytics.schema'
import type { LiveAnalyticsResult } from './live-analytics-result'
import { liveAnalyticsPeriod } from './live-analytics-period'

export const getLiveAnalytics = (filter: LiveAnalyticsFilter) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    // The same half-minute window shares one short-lived provider snapshot across viewers.
    const end = Math.floor(Date.now() / 30_000) * 30_000
    const window = { start: end - filter.minutes * 60_000, end, minutes: filter.minutes }
    const snapshot = yield* (yield* Analytics).live(actor.organizationId, filter, window)
    if (!snapshot)
      return {
        available: false,
        sampled: false,
        generatedAt: Date.now(),
        latestEventAt: null,
        window,
        bucketMinutes: liveAnalyticsPeriod(filter.minutes).bucketMinutes,
        totals: { clicks: 0, clicksLast5Minutes: 0, clicksPerMinute: 0, activeCountries: 0, activeLinks: 0 },
        series: [],
        recentSeries: [],
        countries: [],
        links: [],
        referrers: [],
        points: [],
        recent: [],
      } satisfies LiveAnalyticsResult
    const links = yield* (yield* LinkRepository).identities(actor.organizationId, [
      ...snapshot.links.map((row) => row.value),
      ...snapshot.recent.map((row) => row.linkId),
    ])
    const byId = new Map(links.map((link) => [link.id, link]))
    const linkLabel = (id: string) => {
      const link = byId.get(id)
      return link ? shortLabel(link) : deletedLinkLabel(id)
    }
    return {
      ...snapshot,
      countries: snapshot.countries.map((row) => ({ ...row, label: dimensionLabel('country', row.value) })),
      links: snapshot.links.map((row) => ({ ...row, label: linkLabel(row.value) })),
      referrers: snapshot.referrers.map((row) => ({ ...row, label: dimensionLabel('referrer', row.value) })),
      recent: snapshot.recent.map((row) => {
        const link = byId.get(row.linkId)
        const host = link ? destinationHost(link.destination) : null
        return {
          ...row,
          link: linkLabel(row.linkId),
          faviconSrc: faviconSrc(actor.organizationId, host),
          countryLabel: dimensionLabel('country', row.country),
          device: dimensionLabel('device', row.device),
          referrerFaviconSrc: faviconSrc(actor.organizationId, row.referrer),
          referrer: dimensionLabel('referrer', row.referrer),
        }
      }),
    } satisfies LiveAnalyticsResult
  })
