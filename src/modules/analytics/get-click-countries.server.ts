import { Effect } from 'effect'
import { AppError } from '@/server/app-error'
import { authorize } from '@/modules/auth/authorize.server'
import type { AnalyticsFilter } from './analytics.schema'
import { Analytics } from './analytics.service.server'
import { analyticsWindow } from './analytics-window'

// Visits per country over the span, each country by ISO 3166-1 alpha-2 code.
export const getClickCountries = (filter: AnalyticsFilter) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const window = analyticsWindow(filter, Date.now())
    if (!window)
      return yield* new AppError({
        code: 'INVALID_REQUEST',
        message: 'Choose a time range within the last 90 days.',
        status: 422,
      })
    const countries = yield* (yield* Analytics).countries(actor.organizationId, filter, window)
    return { countries: countries ?? [] }
  })
