import { Effect } from 'effect'
import { milliseconds } from 'date-fns'
import { AppError } from '@/server/app-error'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { shortLabel } from '@/modules/links/short-label'
import { analyticsRetention } from './analytics-retention'
import { analyticsThresholds } from './analytics-thresholds'
import type { AnalyticsFilter } from './analytics.schema'
import { Analytics } from './analytics.service.server'
import { deletedLinkLabel } from './deleted-link-label'
import type { CompareDimension } from './analytics.service.server'
import { dimensionLabel } from './dimension-label'
import { routeOutcomeLabel } from './route-outcome-label'

const week = milliseconds({ days: 7 })
const titles: Record<CompareDimension, string> = {
  referrer: 'Referrer',
  country: 'Country',
  device: 'Device',
  browser: 'Browser',
  os: 'OS',
  linkId: 'Link',
  outcome: 'Route',
}
const invalid = (message: string) => new AppError({ code: 'INVALID_REQUEST', message, status: 422 })

// What differs between a selected span and the same hours a week earlier: values with enough visits on either
// side, ordered by how many visits they gained or lost.
export const getCompare = (filter: AnalyticsFilter, selected: { start: number; end: number }) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const now = Date.now()
    // A stretch that reaches the current hour or day ends now.
    const span = { start: selected.start, end: Math.min(selected.end, now) }
    if (!(span.start < span.end)) return yield* invalid('Select a range that has already happened.')
    // The baseline is the same hours a week earlier, so a longer stretch would overlap its own baseline.
    if (span.end - span.start > week)
      return yield* invalid('Select up to 7 days to compare with the week before.')
    const baseline = { start: span.start - week, end: span.end - week }
    if (baseline.start < now - analyticsRetention)
      return yield* invalid('The week before this range is no longer kept, so it cannot be compared.')
    const rows = yield* (yield* Analytics).compare(actor.organizationId, filter, span, baseline)
    if (!rows)
      return { available: false, selected: span, baseline, totals: { selected: 0, baseline: 0 }, rows: [] }
    // Every visit has a device class, so its rows add up to the totals.
    const totals = rows
      .filter((row) => row.dimension === 'device')
      .reduce(
        (sum, row) => ({ selected: sum.selected + row.selected, baseline: sum.baseline + row.baseline }),
        {
          selected: 0,
          baseline: 0,
        },
      )
    const eligible = rows
      .filter((row) => Math.max(row.selected, row.baseline) >= analyticsThresholds.compareRowClicks)
      .sort((a, b) => Math.abs(b.selected - b.baseline) - Math.abs(a.selected - a.baseline))
      .slice(0, 12)
    const identities = yield* (yield* LinkRepository).identities(
      actor.organizationId,
      eligible.filter((row) => row.dimension === 'linkId').map((row) => row.value),
    )
    const links = new Map(identities.map((link) => [link.id, shortLabel(link)]))
    return {
      available: true,
      selected: span,
      baseline,
      totals,
      rows: eligible.map((row) => ({
        key: `${row.dimension}:${row.value}`,
        dimension: row.dimension,
        dimensionLabel: titles[row.dimension],
        value: row.value,
        label:
          row.dimension === 'linkId'
            ? (links.get(row.value) ?? deletedLinkLabel(row.value))
            : row.dimension === 'outcome'
              ? routeOutcomeLabel(row.value)
              : dimensionLabel(row.dimension, row.value),
        selected: row.selected,
        baseline: row.baseline,
      })),
    }
  })
