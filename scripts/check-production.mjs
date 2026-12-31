import { access, readFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { promisify } from 'node:util'
import { buildArtifactHash } from './build-artifact-hash.mjs'
import { getReleaseCommit } from './get-release-commit.mjs'

if (process.argv.slice(2).some((argument) => !['--prebuilt', '--offline'].includes(argument)))
  throw new Error('Unsupported production check argument. Use --prebuilt and/or --offline.')

const text = await readFile(new URL('../wrangler.json', import.meta.url), 'utf8')
const config = JSON.parse(text)
const production = config.env?.production
if (
  'routes' in config ||
  'route' in config ||
  (production && ('routes' in production || 'route' in production))
)
  throw new Error(
    'Manage domain bindings in Cloudflare, not Wrangler routes: deployment must preserve application-managed domains.',
  )
const vars = production?.vars
const missing = []
if (
  !production?.d1_databases?.[0]?.database_id ||
  production.d1_databases[0].database_id.startsWith('00000000')
)
  missing.push('D1 database_id')
if (!vars?.APP_URL?.startsWith('https://')) missing.push('HTTPS APP_URL')
for (const name of ['PASSWORD_POST_RATE_LIMITER', 'OTP_RATE_LIMITER']) {
  const limiter = production?.ratelimits?.find((binding) => binding?.name === name)
  if (
    !limiter ||
    !/^[1-9]\d*$/.test(limiter.namespace_id ?? '') ||
    !Number.isSafeInteger(limiter.simple?.limit) ||
    limiter.simple.limit < 1 ||
    ![10, 60].includes(limiter.simple?.period)
  )
    missing.push(`${name} rate limiting binding`)
}
// Link metadata fetching relies on the platform to block private addresses.
if (
  !(production?.compatibility_flags ?? config.compatibility_flags)?.includes('global_fetch_strictly_public')
)
  missing.push('global_fetch_strictly_public compatibility flag')
if (!['resend', 'cloudflare'].includes(vars?.MAIL_PROVIDER)) missing.push('MAIL_PROVIDER')
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vars?.MAIL_FROM ?? '')) missing.push('verified MAIL_FROM')
if (!vars?.ADMIN_EMAILS) missing.push('ADMIN_EMAILS')
if (!/^[a-f0-9]{32}$/.test(vars?.CF_ACCOUNT_ID ?? '')) missing.push('CF_ACCOUNT_ID')
if (!!vars?.CF_SAAS_ZONE_ID !== !!vars?.CF_CNAME_TARGET)
  missing.push('both CF_SAAS_ZONE_ID and CF_CNAME_TARGET, or neither')
const linkImageEndpoint = vars?.LINK_IMAGE_S3_ENDPOINT
if (linkImageEndpoint) {
  if (!production?.r2_buckets?.some((bucket) => bucket?.binding === 'LINK_IMAGES'))
    missing.push('LINK_IMAGES R2 binding')
}
if (missing.length)
  throw new Error(
    `Finish production configuration before deploying: ${missing.join(', ')}. See docs/deployment.md.`,
  )

if (process.argv.includes('--prebuilt')) {
  const outputDirectory = fileURLToPath(new URL('../.output', import.meta.url))
  let manifest
  try {
    manifest = JSON.parse(await readFile(new URL('../.output/hiko-build.json', import.meta.url), 'utf8'))
  } catch {
    throw new Error('Missing .output/hiko-build.json. Run pnpm build:production before deploying.')
  }
  if (!/^[0-9a-f]{40}$/i.test(manifest?.commit ?? ''))
    throw new Error('hiko-build.json must record a full Git commit SHA.')
  if (manifest.commit !== (await getReleaseCommit()))
    throw new Error(
      'Production artifact commit does not match the current clean Git HEAD. Rebuild production.',
    )
  if (manifest?.preset !== 'cloudflare-module')
    throw new Error('hiko-build.json preset must be cloudflare-module.')
  if (!/^[0-9a-f]{64}$/i.test(manifest?.artifactSha256 ?? ''))
    throw new Error('hiko-build.json must record artifactSha256.')
  const artifactSha256 = await buildArtifactHash(outputDirectory)
  if (artifactSha256 !== manifest.artifactSha256)
    throw new Error('Production artifact hash does not match hiko-build.json (stale or tampered).')
  const wranglerSha256 = createHash('sha256').update(text).digest('hex')
  if (wranglerSha256 !== manifest.wranglerSha256)
    throw new Error('Generated Wrangler configuration does not match hiko-build.json. Rebuild production.')

  const build = JSON.parse(await readFile(new URL('../.output/nitro.json', import.meta.url), 'utf8'))
  if (build.preset !== 'cloudflare-module') throw new Error('Build the Cloudflare Worker before deploying.')
  await access(new URL('../.output/server/index.mjs', import.meta.url))
  await access(new URL('../.output/public', import.meta.url))
}

// Secret values stay in Cloudflare; this read-only check only receives their names.
// CI can validate source, configuration and artifacts without provider credentials.
// Actual deployment never requests this offline mode.
if (!process.argv.includes('--offline')) {
  let secrets
  try {
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [
        fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url)),
        'secret',
        'list',
        '--env',
        'production',
        '--format',
        'json',
      ],
      { cwd: fileURLToPath(new URL('..', import.meta.url)), timeout: 30_000 },
    )
    secrets = JSON.parse(stdout)
  } catch {
    throw new Error('Could not verify production secrets. Sign in to Wrangler and retry before deploying.')
  }
  const required = ['BETTER_AUTH_SECRET', 'VISITOR_HASH_SECRET', 'CF_API_TOKEN', 'CF_ANALYTICS_TOKEN']
  if (vars.MAIL_PROVIDER === 'resend') required.push('RESEND_API_KEY')
  // Endpoint alone is not enough: missing image credentials fail uploads after deploy.
  if (linkImageEndpoint) required.push('LINK_IMAGE_S3_ACCESS_KEY_ID', 'LINK_IMAGE_S3_SECRET_ACCESS_KEY')
  const absent = required.filter(
    (name) => !Array.isArray(secrets) || !secrets.some((secret) => secret?.name === name),
  )
  if (absent.length)
    throw new Error(
      `Upload production secrets before deploying: ${absent.join(', ')}. See docs/deployment.md.`,
    )
}
