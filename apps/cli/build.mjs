import { build } from 'esbuild'
import { chmod } from 'node:fs/promises'
import { fileURLToPath, URL } from 'node:url'

await build({
  entryPoints: [fileURLToPath(new URL('./src/index.ts', import.meta.url))],
  outfile: fileURLToPath(new URL('./dist/index.mjs', import.meta.url)),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node26',
  banner: { js: '#!/usr/bin/env node' },
})
await chmod(new URL('./dist/index.mjs', import.meta.url), 0o755)
