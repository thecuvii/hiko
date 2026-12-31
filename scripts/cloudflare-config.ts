import { writeFile } from 'node:fs/promises'
import config from '../nitro.config.ts'

const cloudflareConfig = config.cloudflare?.wrangler
if (!cloudflareConfig) throw new Error('Missing Nitro Cloudflare configuration.')

await writeFile(
  new URL('../wrangler.json', import.meta.url),
  JSON.stringify(cloudflareConfig, null, 2) + '\n',
)
