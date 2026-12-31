// Inspect exception messages privately; emit only fixed labels, never SQL, parameters or stacks.
const d1Reasons = [
  [/storage operation exceeded timeout/, 'D1_TIMEOUT'],
  [/D1 DB is overloaded/, 'D1_OVERLOADED'],
  [/reset because its code was updated|caused object to be reset/, 'D1_RESET'],
  [/isolate exceeded its memory limit/, 'D1_MEMORY_LIMIT'],
  [/exceeded its CPU time limit/, 'D1_CPU_LIMIT'],
  [/Network connection lost|Replica disconnected from primary|transient issue on remote node/, 'D1_NETWORK'],
  [/exceeded.*(?:limit|size)/i, 'D1_LIMIT'],
  [/no such (?:table|column)|D1_COLUMN_NOTFOUND/, 'D1_SCHEMA'],
  [/D1_TYPE_ERROR/, 'D1_TYPE_ERROR'],
] as const

export const failureReason = (error: unknown): string => {
  let reason = 'UNKNOWN'
  // AppError and Drizzle wrap provider errors. Bound traversal also handles circular external causes.
  for (let depth = 0; depth < 8 && error instanceof Error; depth++, error = error.cause) {
    const message = error.message
    if (/^D1_(?:ERROR|EXEC_ERROR|TYPE_ERROR|COLUMN_NOTFOUND)\b/.test(message))
      reason = d1Reasons.find(([pattern]) => pattern.test(message))?.[1] ?? 'D1_ERROR'
    else if (/^Analytics query returned \d{3}$/.test(message)) reason = 'ANALYTICS_HTTP_ERROR'
    else if (/^(?:Binding AI\b|AiError|InferenceUpstreamError)/.test(message)) reason = 'WORKERS_AI_ERROR'
  }
  return reason
}
