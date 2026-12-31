import { Effect } from 'effect'
import alpha2To3 from 'countries-list/minimal/countries.2to3.min.json'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { shortLabel } from '@/modules/links/short-label'
import { fail } from '@/server/fail'
import { analyticsDimensions } from './analytics-dimensions'
import type { AnalyticsFilter } from './analytics.schema'
import type { SharedAnalyticsScope } from './shared-analytics'
import { dimensionLabel } from './dimension-label'

export const analyticsShareScope = (org: string, filter: AnalyticsFilter) =>
  Effect.gen(function* () {
    const domain = filter.domainId ? yield* (yield* DomainRepository).get(org, filter.domainId) : null
    const link = filter.linkId ? yield* (yield* LinkRepository).get(org, filter.linkId) : null
    if (
      (filter.domainId && !domain) ||
      (filter.linkId && !link) ||
      (domain && link && domain.id !== link.domainId)
    )
      return yield* fail('INVALID_SHARE_SCOPE', 'Choose a domain and link in this organization.', 422)
    const scope: SharedAnalyticsScope = {
      domain: domain ? `${domain.hostname}${domain.basePath}` : null,
      link: link ? shortLabel(link) : null,
      timeZone: filter.tz,
      bots: filter.bots === true,
      filters: analyticsDimensions.flatMap((dimension): SharedAnalyticsScope['filters'] => {
        const value = filter[dimension]
        if (dimension === 'linkId' || value === undefined) return []
        if (dimension === 'country') {
          const countryCode = Object.hasOwn(alpha2To3, value) ? value : null
          return [{ dimension, label: dimensionLabel(dimension, countryCode ?? ''), countryCode }]
        }
        return [{ dimension, label: dimensionLabel(dimension, value) }]
      }),
    }
    return scope
  })
