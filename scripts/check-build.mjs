import { execFile } from 'node:child_process'
import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const root = fileURLToPath(new URL('..', import.meta.url))

const resolveFromRoot = (...segments) => path.join(root, ...segments)

const assertFile = async (relativePath, { nonEmpty = false } = {}) => {
  const fullPath = resolveFromRoot(relativePath)
  let info
  try {
    info = await stat(fullPath)
  } catch (error) {
    throw new Error(`Missing required build artifact: ${relativePath}`, { cause: error })
  }
  if (!info.isFile()) throw new Error(`Expected ${relativePath} to be a file.`)
  if (nonEmpty && info.size === 0) throw new Error(`Expected ${relativePath} to be non-empty.`)
  return fullPath
}

const listFilesRecursive = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isSymbolicLink()) {
      throw new Error(`Unexpected symlink in build output: ${path.relative(root, fullPath)}`)
    }
    if (entry.isDirectory()) {
      files.push(...(await listFilesRecursive(fullPath)))
    } else if (entry.isFile()) {
      files.push(fullPath)
    }
  }
  return files
}

const expectedPreset = process.env.NITRO_PRESET === 'node_server' ? 'node-server' : 'cloudflare-module'
const nitroPath = await assertFile('.output/nitro.json', { nonEmpty: true })
const nitro = JSON.parse(await readFile(nitroPath, 'utf8'))
if (nitro?.preset !== expectedPreset) {
  throw new Error(
    `Expected .output/nitro.json preset to be ${JSON.stringify(expectedPreset)}, got ${JSON.stringify(nitro?.preset)}.`,
  )
}

await assertFile('.output/server/index.mjs', { nonEmpty: true })

const publicDir = resolveFromRoot('.output', 'public')
const assetsDir = resolveFromRoot('.output', 'public', 'assets')
let assetsStat
try {
  assetsStat = await stat(assetsDir)
} catch (error) {
  throw new Error('Missing required build directory: .output/public/assets', { cause: error })
}
if (!assetsStat.isDirectory()) {
  throw new Error('Expected .output/public/assets to be a directory.')
}

const assetFiles = await listFilesRecursive(assetsDir)
const hasJs = assetFiles.some((file) => file.endsWith('.js'))
const cssFiles = assetFiles.filter((file) => file.endsWith('.css'))
if (!hasJs) throw new Error('Expected .output/public/assets to contain at least one .js file.')
if (cssFiles.length === 0)
  throw new Error('Expected .output/public/assets to contain at least one .css file.')
const appCssFile = cssFiles.find((file) => /^styles-.*\.css$/.test(path.basename(file)))
if (!appCssFile) {
  throw new Error(`Expected .output/public/assets to contain the app stylesheet (styles-*.css).`)
}
const appCssContent = await readFile(appCssFile, 'utf8')
if (!appCssContent.includes('@layer priority')) {
  throw new Error(
    `Expected ${path.relative(root, appCssFile)} to include StyleX generated layers on initial render.`,
  )
}

const publicFiles = await listFilesRecursive(publicDir)
const leakedServerFiles = publicFiles
  .map((file) => path.relative(root, file))
  .filter((relative) => /\.server[.-]|catalog-canvas|devtools/i.test(path.basename(relative)))
if (leakedServerFiles.length > 0) {
  throw new Error(`Disallowed modules leaked into .output/public: ${leakedServerFiles.join(', ')}`)
}
const serverBundle = await readFile(resolveFromRoot('.output/server/index.mjs'), 'utf8')
if (serverBundle.includes('handleDevtoolsRequest')) {
  throw new Error('Devtools request handler leaked into .output/server/index.mjs')
}

if (expectedPreset === 'cloudflare-module') {
  const wranglerPath = await assertFile('wrangler.json', { nonEmpty: true })
  const wrangler = JSON.parse(await readFile(wranglerPath, 'utf8'))
  if (wrangler?.main !== '.output/server/index.mjs') {
    throw new Error(
      `Expected wrangler.json main to be ".output/server/index.mjs", got ${JSON.stringify(wrangler?.main)}.`,
    )
  }
  if (wrangler?.assets?.binding !== 'HIKO_ASSETS') {
    throw new Error(
      `Expected wrangler.json assets.binding to be "HIKO_ASSETS", got ${JSON.stringify(wrangler?.assets?.binding)}.`,
    )
  }
  if (wrangler?.assets?.directory !== '.output/public') {
    throw new Error(
      `Expected wrangler.json assets.directory to be ".output/public", got ${JSON.stringify(wrangler?.assets?.directory)}.`,
    )
  }
  if (wrangler?.assets?.run_worker_first !== true) {
    throw new Error(
      `Expected wrangler.json assets.run_worker_first to be true, got ${JSON.stringify(wrangler?.assets?.run_worker_first)}.`,
    )
  }
  const production = wrangler?.env?.production
  if (production?.assets) {
    if (
      (production.assets.binding !== undefined && production.assets.binding !== 'HIKO_ASSETS') ||
      (production.assets.run_worker_first !== undefined && production.assets.run_worker_first !== true)
    ) {
      throw new Error('wrangler.json env.production.assets must not weaken HIKO_ASSETS or run_worker_first.')
    }
  }
  if (
    'routes' in wrangler ||
    'route' in wrangler ||
    (production && ('routes' in production || 'route' in production))
  ) {
    throw new Error('wrangler.json must not define "routes" or "route" at top-level or under env.production.')
  }
}

const cliPath = await assertFile('apps/cli/dist/index.mjs', { nonEmpty: true })
const { stdout } = await execFileAsync(process.execPath, [cliPath, '--help'], {
  cwd: root,
  timeout: 15_000,
})
if (!stdout.trim()) {
  throw new Error('Expected `node apps/cli/dist/index.mjs --help` to produce non-empty output.')
}

process.stdout.write('Build artifact checks passed.\n')
