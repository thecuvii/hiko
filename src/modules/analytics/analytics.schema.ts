import { Schema, SchemaTransformation } from 'effect'
import { analyticsRanges } from './analytics-ranges'
import { utmFilterValue } from './utm-filter-value'

// Query strings carry booleans as text.
const BooleanFromString = Schema.Literals(['true', 'false']).pipe(
  Schema.decodeTo(
    Schema.Boolean,
    SchemaTransformation.transform({
      decode: (text) => text === 'true',
      encode: (flag) => (flag ? 'true' : 'false'),
    }),
  ),
)
const Value = Schema.optional(
  Schema.String.pipe(Schema.check(Schema.isMinLength(1)), Schema.check(Schema.isMaxLength(200))),
)
const Day = Schema.optional(Schema.String.pipe(Schema.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/))))
const Utm = Schema.optional(
  Schema.String.pipe(Schema.check(Schema.isMaxLength(202)), Schema.refine(utmFilterValue)),
)
export const AnalyticsFilter = Schema.Struct({
  range: Schema.Literals(analyticsRanges),
  // Inclusive calendar days in the viewer's time zone, for custom ranges.
  from: Day,
  to: Day,
  tz: Schema.String.pipe(Schema.check(Schema.isMinLength(1)), Schema.check(Schema.isMaxLength(64))),
  domainId: Value,
  linkId: Value,
  referrer: Value,
  country: Value,
  device: Value,
  browser: Value,
  os: Value,
  utmSource: Utm,
  utmMedium: Utm,
  utmCampaign: Utm,
  utmTerm: Utm,
  utmContent: Utm,
  // A bucket size to chart in, instead of the span's own; hours fall back to days past the most hourly
  // buckets a summary returns.
  bucket: Schema.optional(Schema.Literals(['hour', 'day'])),
  // Also counts the span before bucket by bucket, for a chart that draws it beside the span.
  // Query strings carry it as text.
  previousSeries: Schema.optional(Schema.Union([Schema.Boolean, BooleanFromString])),
  // Counts bot and link-preview requests alongside people.
  // Query strings carry it as text.
  bots: Schema.optional(Schema.Union([Schema.Boolean, BooleanFromString])),
})
export type AnalyticsFilter = typeof AnalyticsFilter.Type
// The flow can go on from links to route branches or countries.
export const FlowQuery = AnalyticsFilter.pipe(
  Schema.fieldsAssign({ third: Schema.optional(Schema.Literals(['route', 'country'])) }),
)
// A selected span in Unix milliseconds, compared with the same span a week earlier.
export const CompareQuery = AnalyticsFilter.pipe(
  Schema.fieldsAssign({ start: Schema.FiniteFromString, end: Schema.FiniteFromString }),
)
// What a view chooses; the time zone is always the viewer's own.
export type AnalyticsSelection = Omit<AnalyticsFilter, 'tz'>
export type AnalyticsBucket = 'hour' | 'day'
export type AnalyticsTotals = { visits: number; visitors: number }
export type AnalyticsItem = { value: string; label: string; visits: number }
