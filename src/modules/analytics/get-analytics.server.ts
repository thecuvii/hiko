import { Effect } from 'effect'
import { AppError } from '@/server/app-error'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { shortLabel } from '@/modules/links/short-label'
import { analyticsDimensions } from './analytics-dimensions'
import type { AnalyticsDimension } from './analytics-dimensions'
import type { AnalyticsFilter, AnalyticsItem } from './analytics.schema'
import { Analytics } from './analytics.service.server'
import { deletedLinkLabel } from './deleted-link-label'
import { analyticsWindow } from './analytics-window'
import { dimensionLabel } from './dimension-label'

const invalid = new AppError({
  code: 'INVALID_REQUEST',
  message: 'Choose a time range within the last 90 days.',
  status: 422,
})

// The route validates the filter's shape; this checks the time window it describes.
export const getAnalytics = (filter: AnalyticsFilter) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const window = analyticsWindow(filter, Date.now())
    if (!window) return yield* invalid
    const result = yield* (yield* Analytics).summary(actor.organizationId, filter, window)
    const linkIds = [...result.breakdowns.linkId.map((item) => item.value), filter.linkId ?? '']
    const identities = yield* (yield* LinkRepository).identities(
      actor.organizationId,
      linkIds.filter(Boolean),
    )
    const labels = new Map(identities.map((link) => [link.id, shortLabel(link)]))
    const linkLabel = (id: string) => labels.get(id) ?? deletedLinkLabel(id)
    const label = (dimension: AnalyticsDimension, value: string) =>
      dimension === 'linkId' ? linkLabel(value) : dimensionLabel(dimension, value)
    const breakdown = (dimension: AnalyticsDimension): AnalyticsItem[] =>
      result.breakdowns[dimension].map((item) => ({ ...item, label: label(dimension, item.value) }))
    return {
      ...result,
      breakdowns: {
        linkId: breakdown('linkId'),
        referrer: breakdown('referrer'),
        country: breakdown('country'),
        device: breakdown('device'),
        browser: breakdown('browser'),
        os: breakdown('os'),
        utmSource: breakdown('utmSource'),
        utmMedium: breakdown('utmMedium'),
        utmCampaign: breakdown('utmCampaign'),
        utmTerm: breakdown('utmTerm'),
        utmContent: breakdown('utmContent'),
      },
      // Names for the active filters, so a view can show what it is narrowed to.
      filters: analyticsDimensions.flatMap((dimension) => {
        const value = filter[dimension]
        return value === undefined ? [] : [{ dimension, value, label: label(dimension, value) }]
      }),
    }
  })
