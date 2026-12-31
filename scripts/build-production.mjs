import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, rm, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { buildArtifactHash } from './build-artifact-hash.mjs'
import { getReleaseCommit } from './get-release-commit.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const outputDirectory = fileURLToPath(new URL('../.output', import.meta.url))
const manifestPath = fileURLToPath(new URL('../.output/hiko-build.json', import.meta.url))

const run = (command, args, env) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      env: env ? { ...process.env, ...env } : process.env,
      stdio: 'inherit',
    })
    child.on('error', reject)
    child.on('close', (code, signal) => {
      if (signal) {
        process.kill(process.pid, signal)
        return
      }
      if (code) process.exit(code)
      resolve()
    })
  })

const commit = await getReleaseCommit()
await rm(manifestPath, { force: true })
await run('pnpm', ['build:cli'])
await run('pnpm', ['cf:config'])
await run('pnpm', ['exec', 'vite', 'build'], { NITRO_PRESET: 'cloudflare_module' })
await run('node', ['scripts/check-build.mjs'])
const after = await getReleaseCommit()
if (after !== commit) throw new Error('Git HEAD changed during the production build.')

const artifactSha256 = await buildArtifactHash(outputDirectory)
const wranglerSha256 = createHash('sha256')
  .update(await readFile(new URL('../wrangler.json', import.meta.url)))
  .digest('hex')
await writeFile(
  manifestPath,
  `${JSON.stringify(
    {
      commit,
      preset: 'cloudflare-module',
      artifactSha256,
      wranglerSha256,
    },
    null,
    2,
  )}\n`,
)
