import { Effect, Schema } from 'effect'
import { fail } from '@/server/fail'
import type { AnalyticsFilter } from '@/modules/analytics/analytics.schema'
import { getCompare } from '@/modules/analytics/get-compare.server'
import { Assistant } from './assistant.service.server'
import { limitAssistant } from './limit-assistant.server'
import { authorize } from '@/modules/auth/authorize.server'

const Summary = Schema.Struct({ sentence: Schema.String, cites: Schema.Array(Schema.Number) })

const instructions = `You explain a traffic change in one sentence of at most 30 words.
You get numbered rows: dimension, value, visits in the selected span, visits a week earlier, and the difference.
Mention the rows that explain the change and cite them as [1], [2]. Use only numbers that appear in the rows.
Do not speculate about causes beyond the rows.`

// One sentence phrasing the compare table on request. The numbers come from the table, never from the model:
// a sentence quoting any other number is rejected.
export const summarizeCompare = (
  env: Cloudflare.Env,
  filter: AnalyticsFilter,
  span: { start: number; end: number },
) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const compare = yield* getCompare(filter, span)
    if (!compare.available || compare.rows.length === 0)
      return yield* fail('NOTHING_TO_SUMMARIZE', 'There are no rows to summarize for this range.', 422)
    yield* limitAssistant(env, actor.organizationId)
    const rows = compare.rows.map((row, index) => ({
      row: index + 1,
      dimension: row.dimensionLabel,
      value: row.label,
      selected: row.selected,
      baseline: row.baseline,
      difference: row.selected - row.baseline,
    }))
    const summary = yield* (yield* Assistant).run({
      name: 'summarize-compare',
      instructions,
      input: JSON.stringify({ totals: compare.totals, rows }),
      schema: Summary,
    })
    const known = new Set(
      [
        compare.totals.selected,
        compare.totals.baseline,
        ...rows.flatMap((row) => [row.row, row.selected, row.baseline, Math.abs(row.difference)]),
      ].map(String),
    )
    // Digits inside a cited label, such as a link named sale-2026, are part of the name, not a number.
    for (const row of rows) for (const digits of row.value.match(/\d+/g) ?? []) known.add(digits)
    const quoted = summary.sentence.replace(/(\d),(\d)/g, '$1$2').match(/\d+(?:\.\d+)?/g) ?? []
    const cites = summary.cites.filter((cite) => Number.isInteger(cite) && cite >= 1 && cite <= rows.length)
    if (quoted.some((value) => !known.has(value)) || cites.length === 0)
      return yield* fail(
        'ASSISTANT_INVALID',
        'The summary did not match the table. Read the rows directly or try again.',
        502,
      )
    const cited = [...new Set(cites)].sort((a, b) => a - b)
    return {
      // The table must show the exact server-owned facts that produced this sentence and its row numbers.
      compare,
      sentence: summary.sentence.trim(),
      cites: cited,
      keys: cited.map((cite) => compare.rows[cite - 1].key),
    }
  })
