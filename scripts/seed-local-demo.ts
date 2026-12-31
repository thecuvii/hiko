import { Effect, Schema } from 'effect'
import { DevtoolsCountsSchema, DevtoolsSessionSchema } from '../src/modules/devtools/devtools-api.schema.ts'

const readyStatus = Schema.Struct({
  ...DevtoolsSessionSchema.fields,
  enabled: Schema.Literal(true),
  ready: Schema.Literal(true),
  counts: DevtoolsCountsSchema,
})

const seed = Effect.gen(function* () {
  const args = process.argv.slice(2)
  if (args.length && (args.length !== 2 || args[0] !== '--url'))
    throw new Error('Usage: pnpm seed:demo [--url http://localhost:3000]')
  const base = new URL(args[1] ?? 'http://localhost:3000')
  if (
    base.protocol !== 'http:' ||
    base.hostname !== 'localhost' ||
    base.username ||
    base.password ||
    base.pathname !== '/' ||
    base.search ||
    base.hash
  )
    throw new Error('The demo seed only accepts a plain http://localhost origin.')

  const setup = yield* Effect.tryPromise(() =>
    fetch(new URL('/api/devtools/setup', base), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base.origin },
      body: '{}',
      redirect: 'error',
    }),
  )
  if (!setup.ok)
    throw new Error(
      `Local Devtools setup failed (${setup.status}). Start the local development server first.`,
    )
  const result = yield* Effect.tryPromise(() => setup.json())
  yield* Schema.decodeUnknownEffect(DevtoolsSessionSchema)(result).pipe(
    Effect.mapError(() => new Error('The local server returned an unexpected demo workspace.')),
  )

  const status = yield* Effect.tryPromise(() => fetch(new URL('/api/devtools', base), { redirect: 'error' }))
  if (!status.ok) throw new Error(`Local Devtools status is unavailable (${status.status}).`)
  const state = yield* Effect.tryPromise(() => status.json())
  const { counts } = yield* Schema.decodeUnknownEffect(readyStatus)(state).pipe(
    Effect.mapError(
      () => new Error('The local server did not return a ready demo workspace with valid counts.'),
    ),
  )
  yield* Effect.sync(() =>
    process.stdout.write(
      `Northstar Studio is ready locally: ${JSON.stringify(counts)}\nOpen ${base.origin}/org/demo-northstar and use Devtools to sign in.\nExisting demo edits and unrelated workspaces were preserved.\n`,
    ),
  )
})

Effect.runPromise(seed).catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : 'Local demo seed failed.'}\n`)
  process.exitCode = 1
})
