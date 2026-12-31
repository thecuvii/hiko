import { Schema } from 'effect'
import { AnalyticsFilter } from './analytics.schema'

export const AnalyticsShareInput = Schema.Struct({
  filter: AnalyticsFilter,
  expiresAt: Schema.Number.pipe(Schema.check(Schema.isInt()), Schema.check(Schema.isGreaterThan(0))),
})
