import { execFile } from 'node:child_process'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { promisify } from 'node:util'

const root = fileURLToPath(new URL('..', import.meta.url))
const capture = promisify(execFile)

export async function getReleaseCommit({ deploying = false } = {}) {
  const { stdout: status } = await capture('git', ['status', '--porcelain'], { cwd: root })
  if (status.trim())
    throw new Error('Git worktree must be clean for a production release (ignored files are excluded).')

  const { stdout } = await capture('git', ['rev-parse', 'HEAD'], { cwd: root })
  const head = stdout.trim()
  if (!/^[0-9a-f]{40}$/i.test(head)) throw new Error('Could not determine a full Git HEAD SHA.')

  if (process.env.WORKERS_CI === '1') {
    if (process.env.WORKERS_CI_COMMIT_SHA !== head)
      throw new Error('Workers Builds commit does not match the clean Git HEAD. Refusing this release.')
    if (deploying && process.env.WORKERS_CI_BRANCH !== 'main')
      throw new Error('Only the main branch may deploy production from Workers Builds.')
  }

  return head
}
