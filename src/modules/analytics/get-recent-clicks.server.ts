import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { shortLabel } from '@/modules/links/short-label'
import { faviconSrc } from '@/modules/links/favicon-src'
import { Analytics } from './analytics.service.server'
import { deletedLinkLabel } from './deleted-link-label'
import { dimensionLabel } from './dimension-label'
import { routeOutcomeLabel } from './route-outcome-label'
import { routeRuleLabel } from './route-rule-label'

// The latest 20 visits within retention, for one link or the whole organization, with readable values.
export const getRecentClicks = (filter: { linkId?: string }) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const events = yield* (yield* Analytics).recent(
      actor.organizationId,
      { range: '90d', tz: 'UTC', ...filter },
      20,
    )
    if (!events) return { available: false, items: [] }
    const links = yield* (yield* LinkRepository).identities(
      actor.organizationId,
      events.map((event) => event.linkId),
    )
    const byId = new Map(links.map((link) => [link.id, link]))
    return {
      available: true,
      items: events.map((event, index) => {
        const link = byId.get(event.linkId)
        return {
          // Visits carry no id of their own; time and position keep keys stable within one response.
          key: `${event.at}:${index}`,
          at: event.at,
          linkId: event.linkId,
          link: link ? shortLabel(link) : deletedLinkLabel(event.linkId),
          country: dimensionLabel('country', event.country),
          countryCode: event.country,
          city: event.city,
          timeZone: event.timeZone,
          device: dimensionLabel('device', event.device),
          os: event.os,
          referrerFaviconSrc: faviconSrc(actor.organizationId, event.referrer),
          referrer: dimensionLabel('referrer', event.referrer),
          route: routeOutcomeLabel(event.outcome),
          // The route only when a rule rather than the default destination served the visit.
          rule: routeRuleLabel(event.outcome),
        }
      }),
    }
  })
