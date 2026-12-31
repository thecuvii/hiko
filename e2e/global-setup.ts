import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const repoRoot = path.resolve(import.meta.dirname, '..')
const serverEntry = path.join(repoRoot, '.output/server/index.mjs')
const publicDir = path.join(repoRoot, '.output/public')
const nitroMetaPath = path.join(repoRoot, '.output/nitro.json')

function hasCloudflareBuild(): boolean {
  if (!existsSync(serverEntry) || !existsSync(publicDir) || !existsSync(nitroMetaPath)) return false
  try {
    const meta = JSON.parse(readFileSync(nitroMetaPath, 'utf8')) as { preset?: string }
    return meta.preset === 'cloudflare-module'
  } catch {
    return false
  }
}

export default function globalSetup() {
  if (process.env.HIKO_E2E_SKIP_BUILD === '1') {
    if (!hasCloudflareBuild()) {
      throw new Error(
        'HIKO_E2E_SKIP_BUILD=1 requires a built cloudflare-module artifact in .output/. Run `pnpm build` first.',
      )
    }
    return
  }
  execFileSync('pnpm', ['build'], { cwd: repoRoot, stdio: 'inherit' })
}
