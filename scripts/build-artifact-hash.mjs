import { createHash } from 'node:crypto'
import { lstat, readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const MANIFEST_NAME = 'hiko-build.json'

/** Stable SHA-256 of every file under `.output`, excluding the provenance manifest. */
export async function buildArtifactHash(outputDirectory) {
  const entries = await readdir(outputDirectory, { withFileTypes: true, recursive: true })
  const relatives = []
  for (const entry of entries) {
    const absolute = path.join(entry.parentPath, entry.name)
    const relative = path.relative(outputDirectory, absolute).split(path.sep).join('/')
    if (entry.isSymbolicLink())
      throw new Error(`Production artifact must not contain symlinks (${relative}).`)
    if (!entry.isFile()) continue
    if (relative === MANIFEST_NAME) continue
    relatives.push(relative)
  }
  relatives.sort()
  const hash = createHash('sha256')
  for (const relative of relatives) {
    const absolute = path.join(outputDirectory, relative)
    const stats = await lstat(absolute)
    if (stats.isSymbolicLink())
      throw new Error(`Production artifact must not contain symlinks (${relative}).`)
    if (!stats.isFile()) throw new Error(`Production artifact path is not a regular file (${relative}).`)
    hash.update(relative)
    hash.update('\0')
    hash.update(
      createHash('sha256')
        .update(await readFile(absolute))
        .digest(),
    )
  }
  return hash.digest('hex')
}
