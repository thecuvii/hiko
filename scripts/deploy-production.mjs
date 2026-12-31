import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { buildArtifactHash } from './build-artifact-hash.mjs'
import { getReleaseCommit } from './get-release-commit.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const outputDirectory = fileURLToPath(new URL('../.output', import.meta.url))
const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url))
const dryRun = process.argv.includes('--dry-run')
if (process.argv.slice(2).some((argument) => argument !== '--dry-run'))
  throw new Error('Unsupported deployment argument. Use --dry-run for read-only release validation.')

const run = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: 'inherit' })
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

const assertSameArtifact = async (expectedHead) => {
  const head = await getReleaseCommit({ deploying: true })
  if (head !== expectedHead)
    throw new Error('Git HEAD no longer matches the captured production deployment revision.')

  let manifest
  try {
    manifest = JSON.parse(await readFile(new URL('../.output/hiko-build.json', import.meta.url), 'utf8'))
  } catch {
    throw new Error('Missing .output/hiko-build.json. Run pnpm build:production before deploy:prebuilt.')
  }
  if (manifest?.commit !== expectedHead)
    throw new Error(
      'Production artifact commit does not match the current Git HEAD. Rebuild with pnpm build:production.',
    )
  if (manifest?.preset !== 'cloudflare-module')
    throw new Error('Production artifact preset must be cloudflare-module.')
  if (!/^[0-9a-f]{64}$/i.test(manifest?.artifactSha256 ?? ''))
    throw new Error('Production artifact manifest is missing a valid artifactSha256.')

  const artifactSha256 = await buildArtifactHash(outputDirectory)
  if (artifactSha256 !== manifest.artifactSha256)
    throw new Error('Production artifact hash does not match hiko-build.json (stale or tampered).')
  const wranglerSha256 = createHash('sha256')
    .update(await readFile(new URL('../wrangler.json', import.meta.url)))
    .digest('hex')
  if (wranglerSha256 !== manifest.wranglerSha256)
    throw new Error('Generated Wrangler configuration does not match hiko-build.json. Rebuild production.')
}

const head = await getReleaseCommit({ deploying: true })

await assertSameArtifact(head)
await run('pnpm', ['check:production', '--prebuilt'])
await assertSameArtifact(head)
if (!dryRun) await run('pnpm', ['db:migrate:production'])
await assertSameArtifact(head)
const short = head.slice(0, 7)
await run(process.execPath, [
  wrangler,
  'deploy',
  '--env',
  'production',
  '--tag',
  `git-${short}`,
  '--message',
  `Git commit ${head}`,
  ...(dryRun ? ['--dry-run'] : []),
])
