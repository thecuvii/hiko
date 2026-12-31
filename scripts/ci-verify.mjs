import { spawn } from 'node:child_process'
import os from 'node:os'
import { performance } from 'node:perf_hooks'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const workerShardMaxWorkers = String(Math.max(2, Math.min(5, Math.ceil(os.availableParallelism() / 2))))
const activeChildren = new Set()
let aborting = false

// Placeholders validate the production build without a real instance's settings; nothing here is deployed.
process.env.DEPLOY_ACCOUNT_ID ??= '0'.repeat(32)
process.env.DEPLOY_APP_URL ??= 'https://hiko.example.com'
process.env.DEPLOY_MAIL_FROM ??= 'noreply@example.com'
process.env.DEPLOY_ADMIN_EMAILS ??= 'admin@example.com'
process.env.DEPLOY_D1_ID ??= '11111111-1111-4111-8111-111111111111'
process.env.DEPLOY_KV_ID ??= '1'.repeat(32)
process.env.DEPLOY_LINK_IMAGES_BUCKET ??= 'hiko-link-images'

const formatSeconds = (ms) => `${(ms / 1000).toFixed(1)}s`

const writePrefixedLines = (stream, prefix, state, chunk, flush = false) => {
  state.buffer += chunk.toString()
  const lines = state.buffer.split('\n')
  state.buffer = flush ? '' : (lines.pop() ?? '')
  for (const line of lines) {
    if (!flush || line.length > 0) {
      stream.write(`${prefix} ${line}\n`)
    }
  }
}

const terminateActiveChildren = (signal = 'SIGTERM') => {
  for (const child of activeChildren) {
    if (child.exitCode === null && !child.killed) {
      child.kill(signal)
    }
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    aborting = true
    terminateActiveChildren(signal)
    process.exit(1)
  })
}

const runStep = (trackName, stepLabel, command, args, env) =>
  new Promise((resolve, reject) => {
    if (aborting) {
      reject(new Error(`[${trackName}] Aborted before starting: ${stepLabel}`))
      return
    }
    const prefix = `[${trackName}]`
    const startedAt = performance.now()
    process.stdout.write(`${prefix} -> ${stepLabel}\n`)

    const child = spawn(command, args, {
      cwd: root,
      env: env ? { ...process.env, ...env } : process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    activeChildren.add(child)

    const stdoutState = { buffer: '' }
    const stderrState = { buffer: '' }

    child.stdout.on('data', (chunk) => writePrefixedLines(process.stdout, prefix, stdoutState, chunk))
    child.stderr.on('data', (chunk) => writePrefixedLines(process.stderr, prefix, stderrState, chunk))

    child.on('error', (error) => {
      activeChildren.delete(child)
      reject(error)
    })

    child.on('close', (code, signal) => {
      activeChildren.delete(child)
      writePrefixedLines(process.stdout, prefix, stdoutState, '', true)
      writePrefixedLines(process.stderr, prefix, stderrState, '', true)
      const durationMs = performance.now() - startedAt
      if (code === 0 && !signal) {
        process.stdout.write(`${prefix} ok ${stepLabel} (${formatSeconds(durationMs)})\n`)
        resolve({ stepLabel, durationMs })
        return
      }
      const detail = signal ? `signal ${signal}` : `exit code ${code}`
      reject(new Error(`[${trackName}] Failed ${stepLabel} (${detail}) after ${formatSeconds(durationMs)}.`))
    })
  })

const runTrack = async (trackName, steps, { continueOnError = false } = {}) => {
  const startedAt = performance.now()
  const timings = []
  const errors = []
  for (const step of steps) {
    try {
      if (step.parallel) {
        const subSettled = await Promise.allSettled(
          step.parallel.map((sub) => runStep(trackName, sub.label, sub.command, sub.args, sub.env)),
        )
        for (const res of subSettled) {
          if (res.status === 'fulfilled') timings.push(res.value)
          else errors.push(res.reason)
        }
        if (errors.length > 0 && !continueOnError) break
      } else {
        timings.push(await runStep(trackName, step.label, step.command, step.args, step.env))
      }
    } catch (error) {
      errors.push(error)
      if (!continueOnError) break
    }
  }
  const durationMs = performance.now() - startedAt
  if (errors.length > 0) {
    const combined = new Error(errors.map((e) => (e instanceof Error ? e.message : String(e))).join('\n'))
    combined.durationMs = durationMs
    throw combined
  }
  return {
    trackName,
    durationMs,
    timings,
  }
}

const tracks = [
  {
    name: 'quality',
    continueOnError: true,
    steps: [
      { label: 'pnpm format:check', command: 'pnpm', args: ['format:check'] },
      { label: 'pnpm lint', command: 'pnpm', args: ['lint'] },
      { label: 'pnpm typecheck', command: 'pnpm', args: ['typecheck'] },
      { label: 'pnpm test:unit', command: 'pnpm', args: ['test:unit'] },
    ],
  },
  {
    name: 'workers-1',
    steps: [
      {
        label: 'pnpm test:workers --shard=1/2',
        command: 'pnpm',
        args: ['test:workers', '--shard=1/2', `--maxWorkers=${workerShardMaxWorkers}`],
      },
    ],
  },
  {
    name: 'workers-2',
    steps: [
      {
        label: 'pnpm test:workers --shard=2/2',
        command: 'pnpm',
        args: ['test:workers', '--shard=2/2', `--maxWorkers=${workerShardMaxWorkers}`],
      },
    ],
  },
  {
    name: 'build+e2e',
    steps: [
      { label: 'pnpm build:cli', command: 'pnpm', args: ['build:cli'] },
      { label: 'pnpm build:production', command: 'pnpm', args: ['build:production'] },
      { label: 'node scripts/check-build.mjs', command: process.execPath, args: ['scripts/check-build.mjs'] },
      {
        label: 'pnpm check:production --prebuilt --offline',
        command: 'pnpm',
        args: ['check:production', '--prebuilt', '--offline'],
      },
      // Run E2E and Wrangler dry-run concurrently once .output/ is verified.
      {
        parallel: [
          {
            label: 'pnpm test:e2e (prebuilt)',
            command: 'pnpm',
            args: ['test:e2e'],
            env: { HIKO_E2E_SKIP_BUILD: '1' },
          },
          {
            label: 'wrangler deploy --env production --dry-run',
            command: 'pnpm',
            args: ['exec', 'wrangler', 'deploy', '--env', 'production', '--dry-run'],
          },
        ],
      },
    ],
  },
  {
    name: 'node-preset',
    steps: [
      {
        label: 'pnpm build:node',
        command: 'pnpm',
        args: ['build:node'],
        env: { HIKO_OUTPUT_DIR: '.output-node', HIKO_BUILD_DIR: '.nitro-node' },
      },
    ],
  },
]

const suiteStartedAt = performance.now()
const settled = await Promise.allSettled(
  tracks.map((track) =>
    runTrack(track.name, track.steps, { continueOnError: Boolean(track.continueOnError) }),
  ),
)

const totalMs = performance.now() - suiteStartedAt
const failures = []
process.stdout.write('\nCI verification summary:\n')
for (let i = 0; i < settled.length; i += 1) {
  const outcome = settled[i]
  const name = tracks[i].name
  if (outcome.status === 'fulfilled') {
    process.stdout.write(`  [${name}] ok ${formatSeconds(outcome.value.durationMs)}\n`)
  } else {
    const dur = outcome.reason?.durationMs ? ` (${formatSeconds(outcome.reason.durationMs)})` : ''
    process.stdout.write(`  [${name}] FAILED${dur}\n`)
    failures.push(outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason))
  }
}
process.stdout.write(`Total wall time: ${formatSeconds(totalMs)}\n`)
if (failures.length > 0) {
  process.stderr.write(`\n${failures.join('\n')}\n`)
  process.exit(1)
}
