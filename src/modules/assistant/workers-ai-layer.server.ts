import { Effect, Layer, Schema } from 'effect'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { withLogTiming } from '@/server/with-log-timing.server'
import { assistantModel } from './assistant-model'
import { Assistant } from './assistant.service.server'

const assistantTimeoutMs = 15_000

// Workers AI behind the Assistant service. JSON mode may answer with an object or with JSON text.
export const workersAiLayer = (env: Cloudflare.Env) =>
  Layer.succeed(Assistant, {
    run: (task) =>
      Effect.gen(function* () {
        const { schema, definitions } = Schema.toJsonSchemaDocument(task.schema)
        const output = yield* attempt(async () => {
          let timer: ReturnType<typeof setTimeout> | undefined
          try {
            const result: unknown = await Promise.race([
              env.AI.run(assistantModel, {
                messages: [
                  { role: 'system', content: task.instructions },
                  { role: 'user', content: task.input },
                ],
                response_format: {
                  type: 'json_schema',
                  json_schema: Object.keys(definitions).length ? { ...schema, $defs: definitions } : schema,
                },
                max_tokens: 512,
                temperature: 0.2,
              }),
              new Promise<never>((_, reject) => {
                timer = setTimeout(
                  () =>
                    reject(
                      new AppError({
                        code: 'ASSISTANT_TIMEOUT',
                        message: 'The assistant took too long to respond. Try again.',
                        status: 504,
                      }),
                    ),
                  assistantTimeoutMs,
                )
              }),
            ])
            return typeof result === 'object' && result !== null && 'response' in result
              ? result.response
              : result
          } finally {
            clearTimeout(timer)
          }
        }, 'The assistant is not available right now.')
        // Text that is not JSON is an unexpected answer, like one that fails the schema.
        return yield* (
          typeof output === 'string'
            ? Schema.decodeUnknownEffect(Schema.fromJsonString(task.schema))(output)
            : Schema.decodeUnknownEffect(task.schema)(output)
        ).pipe(
          Effect.mapError(
            () =>
              new AppError({
                code: 'ASSISTANT_INVALID',
                message: 'The assistant answered in an unexpected way. Try again or continue by hand.',
                status: 502,
              }),
          ),
        )
      }).pipe(withLogTiming('assistantRun')),
  })
