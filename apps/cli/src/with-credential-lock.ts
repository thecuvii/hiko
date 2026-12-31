import { chmod, mkdir, open, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { setTimeout } from 'node:timers/promises'

export async function withCredentialLock<T>(file: string, action: () => Promise<T>): Promise<T> {
  const directory = dirname(file)
  await mkdir(directory, { recursive: true, mode: 0o700 })
  await chmod(directory, 0o700)
  const lockFile = `${file}.lock`
  const deadline = Date.now() + 5_000
  let lock
  while (!lock) {
    try {
      lock = await open(lockFile, 'wx', 0o600)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST')
        throw new Error('Could not lock Hiko credentials. Check config directory permissions.', {
          cause: error,
        })
      if (Date.now() >= deadline)
        throw new Error(
          'Credentials are busy. Retry after the other Hiko CLI finishes. If interrupted, remove config.json.lock only after checking that no other Hiko CLI is running.',
          { cause: error },
        )
      await setTimeout(25)
    }
  }
  try {
    return await action()
  } finally {
    try {
      await lock.close()
    } finally {
      await rm(lockFile)
    }
  }
}
