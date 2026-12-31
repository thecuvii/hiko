import { Effect, Schema } from 'effect'
import { liveAnalyticsDefaultMinutes, liveAnalyticsPeriods } from './live-analytics-period'
import type { LiveAnalyticsMinutes } from './live-analytics-period'

const Id = Schema.optional(
  Schema.String.pipe(Schema.check(Schema.isMinLength(1)), Schema.check(Schema.isMaxLength(200))),
)
const Minutes = Schema.FiniteFromString.pipe(
  Schema.refine((minutes): minutes is LiveAnalyticsMinutes =>
    liveAnalyticsPeriods.some((period) => period.minutes === minutes),
  ),
)

export const LiveAnalyticsFilter = Schema.Struct({
  minutes: Minutes.pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(liveAnalyticsDefaultMinutes))),
  domainId: Id,
  linkId: Id,
})
export type LiveAnalyticsFilter = typeof LiveAnalyticsFilter.Type
