import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import process from 'node:process'
import { setTimeout } from 'node:timers/promises'

// Verifies the portable server bundle can boot. This is not a Docker adapter test.
const port = 3012
const outputDir = process.env.HIKO_OUTPUT_DIR || '.output'
const server = spawn(process.execPath, [`${outputDir}/server/index.mjs`], {
  env: { ...process.env, NITRO_HOST: '127.0.0.1', NITRO_PORT: String(port) },
  stdio: ['ignore', 'ignore', 'pipe'],
})
const exited = once(server, 'exit')
let diagnostics = ''
server.stderr.on('data', (chunk) => {
  diagnostics += chunk.toString()
})
try {
  let response
  for (let attempt = 0; attempt < 50; attempt++) {
    response = await globalThis.fetch(`http://127.0.0.1:${port}/health`).catch(() => undefined)
    if (response || server.exitCode !== null) break
    await setTimeout(100)
  }
  assert.ok(response, `Node server failed to start: ${diagnostics}`)
  assert.equal(response.status, 503)
  assert.equal((await response.json()).error.code, 'RUNTIME_NOT_CONFIGURED')
} finally {
  server.kill('SIGTERM')
  await exited
}
