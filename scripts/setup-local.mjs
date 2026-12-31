import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { URL } from 'node:url'

const dotenv = ['.env', '.env.local'].some((file) => existsSync(new URL(`../${file}`, import.meta.url)))
const legacy = existsSync(new URL('../.dev.vars', import.meta.url))
if (dotenv && legacy)
  throw new Error(
    'Choose .env files or legacy .dev.vars, not both: Wrangler ignores .env when .dev.vars exists. No files were changed.',
  )

if (!dotenv && !legacy) {
  try {
    await writeFile(
      new URL('../.env', import.meta.url),
      [
        `BETTER_AUTH_SECRET=${randomBytes(32).toString('hex')}`,
        `VISITOR_HASH_SECRET=${randomBytes(32).toString('hex')}`,
        'RESEND_API_KEY=',
        'CF_API_TOKEN=',
        'CF_ANALYTICS_TOKEN=',
        '',
      ].join('\n'),
      { flag: 'wx', mode: 0o600 },
    )
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
}
