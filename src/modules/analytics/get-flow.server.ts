import { Effect } from 'effect'
import { AppError } from '@/server/app-error'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { shortLabel } from '@/modules/links/short-label'
import type { AnalyticsFilter } from './analytics.schema'
import { Analytics } from './analytics.service.server'
import { deletedLinkLabel } from './deleted-link-label'
import { analyticsWindow } from './analytics-window'
import { dimensionLabel } from './dimension-label'
import { foldFlow } from './fold-flow'
import { routeOutcomeLabel } from './route-outcome-label'

const thirds = { route: 'Route', country: 'Country' } as const

// Visits from source to link, optionally on to the route branch or country, five values per stage plus Other.
export const getFlow = (filter: AnalyticsFilter, third: 'route' | 'country' | null) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const window = analyticsWindow(filter, Date.now())
    if (!window)
      return yield* new AppError({
        code: 'INVALID_REQUEST',
        message: 'Choose a time range within the last 90 days.',
        status: 422,
      })
    const rows = yield* (yield* Analytics).flow(actor.organizationId, filter, window, third)
    if (!rows) return { available: false, stages: [], links: [] }
    const identities = yield* (yield* LinkRepository).identities(actor.organizationId, [
      ...new Set(rows.flatMap((row) => (row.linkId === null ? [] : [row.linkId]))),
    ])
    const labels = new Map(identities.map((link) => [link.id, shortLabel(link)]))
    return {
      available: true,
      ...foldFlow(rows, third && { key: third, label: thirds[third] }, {
        source: (value) => dimensionLabel('referrer', value),
        link: (value) => labels.get(value) ?? deletedLinkLabel(value),
        third: (value) => (third === 'country' ? dimensionLabel('country', value) : routeOutcomeLabel(value)),
      }),
    }
  })
