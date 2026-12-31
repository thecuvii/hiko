import crypto from 'node:crypto'
import dns from 'node:dns'
import { readdirSync, readFileSync } from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { Log, LogLevel, Miniflare } from 'miniflare'
import type { WorkerOptions } from 'miniflare'

// Ensure Node HTTP/fetch resolves localhost to IPv4 127.0.0.1 first, matching Miniflare's listener.
dns.setDefaultResultOrder('ipv4first')

// Miniflare 4.20260730.0 bundles workerd with a maximum supported compatibility date of 2026-08-06
// (nitro.config.ts targets 2026-08-15 for Cloudflare production).
const WORKERD_COMPATIBILITY_DATE = '2026-08-06'
const DB_INTERNAL_URL = 'http://e2e-db.internal/'
const STARTUP_MAX_ATTEMPTS = 5
const REPO_ROOT = path.resolve(import.meta.dirname, '../..')

type SqlStatement = {
  sql: string
  params?: unknown[]
}

export type WorkerServer = {
  baseURL: string
  port: number
  query: <T extends Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>
  execute: (sql: string, params?: unknown[]) => Promise<void>
  batch: (statements: SqlStatement[]) => Promise<void>
  readLatestOtp: (email: string, timeoutMs?: number) => Promise<string>
  // Writes directly to D1 (triggers record sync_change, no DO push); call before opening workspace tabs.
  seedActiveDomain: (
    organizationId: string,
    options?: { hostname?: string; basePath?: string; isDefault?: boolean },
  ) => Promise<{ id: string; hostname: string }>
  dispose: () => Promise<void>
}

function reserveFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      if (!address || typeof address === 'string') {
        server.close()
        reject(new Error('Failed to reserve an ephemeral TCP port.'))
        return
      }
      const { port } = address
      server.close((closeError) => {
        if (closeError) reject(closeError)
        else resolve(port)
      })
    })
  })
}

function readMigrationBatches(migrationsDir: string): string[][] {
  const files = readdirSync(migrationsDir)
    .filter((entry) => entry.endsWith('.sql'))
    .sort()
  return files.map((file) => {
    const content = readFileSync(path.join(migrationsDir, file), 'utf8')
    return content
      .split('--> statement-breakpoint')
      .map((statement) => statement.trim())
      .filter((statement) => statement.length > 0)
  })
}

function collectServerModules(serverDir: string): Array<{ type: 'ESModule'; path: string }> {
  const entryPath = path.join(serverDir, 'index.mjs')
  const discovered: string[] = []
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(fullPath)
      else if (entry.isFile() && (entry.name.endsWith('.mjs') || entry.name.endsWith('.js')))
        discovered.push(fullPath)
    }
  }
  walk(serverDir)
  discovered.sort()
  const rest = discovered.filter((filePath) => filePath !== entryPath)
  return [
    { type: 'ESModule', path: entryPath },
    ...rest.map((filePath) => ({ type: 'ESModule' as const, path: filePath })),
  ]
}

function createDbHelperScript(token: string): string {
  return `
const EXPECTED_TOKEN = ${JSON.stringify(token)};
export default {
  async fetch(request, env) {
    if (request.headers.get('x-e2e-token') !== EXPECTED_TOKEN) {
      return new Response('Forbidden', { status: 403 });
    }
    const payload = await request.json();
    const bind = (sql, params) => {
      const stmt = env.DB.prepare(sql);
      return Array.isArray(params) && params.length > 0 ? stmt.bind(...params) : stmt;
    };
    if (payload.op === 'batch') {
      const results = await env.DB.batch(payload.statements.map((item) => bind(item.sql, item.params)));
      return Response.json({ ok: true, count: results.length });
    }
    if (payload.op === 'all') {
      const { results } = await bind(payload.sql, payload.params).all();
      return Response.json({ results });
    }
    if (payload.op === 'run') {
      const { meta } = await bind(payload.sql, payload.params).run();
      return Response.json({ meta });
    }
    return Response.json({ error: 'Unknown op' }, { status: 400 });
  },
};
`
}

function probeHealth(port: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const request = http.request(
      {
        host: '127.0.0.1',
        port,
        path: '/health',
        method: 'GET',
        headers: { host: `localhost:${port}` },
        timeout: 2_000,
      },
      (response) => {
        response.resume()
        response.on('end', () => resolve(response.statusCode ?? 0))
      },
    )
    request.on('timeout', () => request.destroy(new Error('Health probe timed out')))
    request.on('error', reject)
    request.end()
  })
}

async function waitForHealth(port: number, timeoutMs = 15_000): Promise<void> {
  const deadline = Date.now() + timeoutMs
  let lastError = 'No response'
  while (Date.now() < deadline) {
    try {
      const status = await probeHealth(port)
      if (status === 200) return
      lastError = `HTTP ${status}`
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error)
    }
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  throw new Error(`Timed out waiting for http://localhost:${port}/health (${lastError})`)
}

function createMiniflareInstance(port: number, dbToken: string): Miniflare {
  const baseURL = `http://localhost:${port}`
  const serverDir = path.join(REPO_ROOT, '.output/server')
  const publicDir = path.join(REPO_ROOT, '.output/public')

  const mainWorker: WorkerOptions = {
    name: 'hiko',
    compatibilityDate: WORKERD_COMPATIBILITY_DATE,
    compatibilityFlags: ['nodejs_compat', 'global_fetch_strictly_public', 'enable_request_signal'],
    modulesRoot: serverDir,
    modules: collectServerModules(serverDir),
    assets: {
      directory: publicDir,
      binding: 'HIKO_ASSETS',
      routerConfig: {
        has_user_worker: true,
        invoke_user_worker_ahead_of_assets: true,
      },
    },
    d1Databases: { DB: 'hiko-e2e' },
    r2Buckets: { LINK_IMAGES: 'hiko-link-images-e2e' },
    kvNamespaces: { LINK_RESOLUTION_CACHE: 'hiko-link-cache-e2e' },
    durableObjects: {
      ORGANIZATION_SYNC: { className: 'OrganizationSync', useSQLite: true },
    },
    analyticsEngineDatasets: {
      ANALYTICS: { dataset: 'hiko_clicks' },
    },
    ratelimits: {
      API_KEY_RATE_LIMITER: { namespace_id: '1001', simple: { limit: 120, period: 60 } },
      LINK_IMAGE_UPLOAD_RATE_LIMITER: { namespace_id: '1002', simple: { limit: 20, period: 60 } },
      ASSISTANT_RATE_LIMITER: { namespace_id: '1003', simple: { limit: 20, period: 60 } },
      PASSWORD_POST_RATE_LIMITER: { namespace_id: '1004', simple: { limit: 20, period: 60 } },
      OTP_RATE_LIMITER: { namespace_id: '1005', simple: { limit: 20, period: 60 } },
    },
    bindings: {
      APP_URL: baseURL,
      ENVIRONMENT: 'development',
      LOCAL_DEMO_ORGANIZATION_ID: 'demo-northstar',
      MAIL_PROVIDER: 'local',
      MAIL_FROM: 'hiko@example.com',
      BETTER_AUTH_SECRET: crypto.randomBytes(32).toString('hex'),
      VISITOR_HASH_SECRET: crypto.randomBytes(32).toString('hex'),
      ADMIN_EMAILS: '',
      CF_ACCOUNT_ID: '',
      CF_API_TOKEN: '',
      CF_ANALYTICS_TOKEN: '',
      CF_SAAS_ZONE_ID: '',
      CF_CNAME_TARGET: '',
      CF_WORKER_NAME: 'hiko',
      ANALYTICS_DATASET: 'hiko_clicks',
      LINK_METADATA_LOCAL_HOSTS: '',
      LINK_IMAGE_S3_ENDPOINT: '',
      RESEND_API_KEY: '',
    },
  }

  const e2eDbWorker: WorkerOptions = {
    name: 'e2e-db',
    routes: ['e2e-db.internal/*'],
    compatibilityDate: WORKERD_COMPATIBILITY_DATE,
    modules: true,
    script: createDbHelperScript(dbToken),
    d1Databases: { DB: 'hiko-e2e' },
  }

  return new Miniflare({
    host: '127.0.0.1',
    port,
    log: new Log(LogLevel.ERROR),
    d1Persist: false,
    r2Persist: false,
    kvPersist: false,
    durableObjectsPersist: false,
    cachePersist: false,
    analyticsEngineDatasetsPersist: false,
    workers: [mainWorker, e2eDbWorker],
  })
}

export async function startWorkerServer(): Promise<WorkerServer> {
  const migrationsDir = path.join(REPO_ROOT, 'drizzle')
  const migrationBatches = readMigrationBatches(migrationsDir)
  const dbToken = crypto.randomBytes(24).toString('hex')

  let mf: Miniflare | null = null
  let port = 0
  let lastError: unknown

  for (let attempt = 0; attempt < STARTUP_MAX_ATTEMPTS; attempt += 1) {
    port = await reserveFreePort()
    const candidate = createMiniflareInstance(port, dbToken)
    try {
      await candidate.ready
      mf = candidate
      break
    } catch (error) {
      lastError = error
      await candidate.dispose().catch(() => {})
    }
  }

  if (!mf) {
    throw new Error(`Failed to start Miniflare after ${STARTUP_MAX_ATTEMPTS} attempts.`, {
      cause: lastError,
    })
  }

  const instance = mf
  const baseURL = `http://localhost:${port}`

  const callDb = async <T>(body: unknown): Promise<T> => {
    const response = await instance.dispatchFetch(DB_INTERNAL_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-e2e-token': dbToken,
      },
      body: JSON.stringify(body),
    })
    if (!response.ok) {
      const detail = await response.text()
      throw new Error(`e2e-db request failed (${response.status}): ${detail}`)
    }
    return (await response.json()) as T
  }

  const batch = async (statements: SqlStatement[]) => {
    if (statements.length === 0) return
    await callDb<{ ok: boolean }>({ op: 'batch', statements })
  }

  const query = async <T extends Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> => {
    const payload = await callDb<{ results: T[] }>({ op: 'all', sql, params })
    return payload.results
  }

  const execute = async (sql: string, params: unknown[] = []): Promise<void> => {
    await callDb<{ meta: unknown }>({ op: 'run', sql, params })
  }

  try {
    for (const statements of migrationBatches) {
      await batch(statements.map((sql) => ({ sql })))
    }
    await waitForHealth(port)
  } catch (error) {
    await instance.dispose().catch(() => {})
    throw error
  }

  return {
    baseURL,
    port,
    query,
    execute,
    batch,
    async readLatestOtp(email: string, timeoutMs = 10_000): Promise<string> {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        const rows = await query<{ body: string }>(
          'SELECT body FROM local_mail WHERE recipient = ? ORDER BY created_at DESC, rowid DESC LIMIT 1',
          [email.toLowerCase()],
        )
        const match = /\b(\d{6})\b/.exec(rows[0]?.body ?? '')
        if (match) return match[1]
        await new Promise((resolve) => setTimeout(resolve, 100))
      }
      throw new Error(`Timed out waiting for 6-digit OTP email for ${email}`)
    },
    async seedActiveDomain(organizationId, options = {}) {
      const id = `dom-${crypto.randomUUID().slice(0, 12)}`
      const hostname = options.hostname ?? `go-${crypto.randomUUID().slice(0, 8)}.example`
      const basePath = options.basePath ?? ''
      const isDefault = options.isDefault ?? true
      const now = Date.now()
      const statements: SqlStatement[] = []
      if (isDefault) {
        statements.push({
          sql: 'UPDATE domain SET is_default = 0 WHERE organization_id = ? AND is_default = 1',
          params: [organizationId],
        })
      }
      statements.push({
        sql: `INSERT INTO domain (
          id, organization_id, hostname, base_path, provider,
          ownership_token, ownership_verified, dns_status, tls_status, provider_status,
          validation_records, enabled, is_default, next_check_at, last_checked_at, created_at
        ) VALUES (?, ?, ?, ?, 'cloudflare-worker', ?, 1, 'active', 'active', 'active', '[]', 1, ?, ?, ?, ?)`,
        params: [
          id,
          organizationId,
          hostname,
          basePath,
          `e2e-${crypto.randomUUID()}`,
          isDefault ? 1 : 0,
          now + 86_400_000,
          now,
          now,
        ],
      })
      await batch(statements)
      return { id, hostname }
    },
    async dispose() {
      await instance.dispose()
    },
  }
}
