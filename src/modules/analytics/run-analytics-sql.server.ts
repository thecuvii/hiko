import { Effect, Schema } from 'effect'
import { attempt } from '@/server/attempt'
import { withLogTiming } from '@/server/with-log-timing.server'
import { analyticsStatement } from './analytics-statement'

const Row = Schema.Record(Schema.String, Schema.Union([Schema.String, Schema.Number, Schema.Null]))
const QueryResponse = Schema.Struct({ data: Schema.Array(Row) })

// Runs one Analytics Engine SQL statement; `{table}` stands for the click dataset.
// Resolves to null when this instance has no analytics credentials.
export const runAnalyticsSql = (env: Cloudflare.Env, statement: string) =>
  !env.CF_ANALYTICS_TOKEN || !env.CF_ACCOUNT_ID || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(env.ANALYTICS_DATASET)
    ? Effect.succeed(null)
    : attempt(async () => {
        const response = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/analytics_engine/sql`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`, 'Content-Type': 'text/plain' },
            body: analyticsStatement(statement, env.ANALYTICS_DATASET),
            signal: AbortSignal.timeout(10_000),
          },
        )
        if (!response.ok) throw new Error(`Analytics query returned ${response.status}`)
        return Schema.decodeUnknownSync(QueryResponse)(await response.json()).data
      }, 'Analytics are temporarily unavailable.').pipe(withLogTiming('analyticsQuery'))
