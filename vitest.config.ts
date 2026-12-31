import os from 'node:os'
import process from 'node:process'
import { createClient } from '@libsql/client'
import { defineConfig } from 'vitest/config'
import { cloudflareTest, readD1Migrations, type D1Migration } from '@cloudflare/vitest-plugin'

const escapeSqlIdentifier = (identifier: string) => `"${identifier.replaceAll('"', '""')}"`

// Apply historical migrations once in memory and extract a single consolidated DDL + seed batch
// so Workers tests do not replay 20+ incremental CREATE/ALTER/DROP migrations before each test.
async function buildConsolidatedD1Migrations(migrationsDir: string): Promise<D1Migration[]> {
  const migrations = await readD1Migrations(migrationsDir)
  const client = createClient({ url: ':memory:' })
  try {
    for (const migration of migrations) {
      for (const query of migration.queries) {
        await client.execute(query)
      }
    }

    const objects = await client.execute(`
      SELECT type, name, sql
      FROM sqlite_master
      WHERE sql IS NOT NULL
        AND name NOT LIKE 'sqlite_%'
      ORDER BY
        CASE type
          WHEN 'table' THEN 0
          WHEN 'index' THEN 1
          WHEN 'view' THEN 2
          WHEN 'trigger' THEN 3
          ELSE 4
        END,
        rowid
    `)

    const preSeedQueries: string[] = []
    const triggerQueries: string[] = []
    const userTables: string[] = []

    for (const row of objects.rows) {
      const type = row.type
      const name = row.name
      const sql = row.sql
      if (typeof type !== 'string' || typeof name !== 'string' || typeof sql !== 'string') continue
      const normalized = sql.trim().replace(/;+$/u, '')
      if (!normalized) continue
      if (type === 'trigger') {
        triggerQueries.push(`${normalized};`)
      } else {
        preSeedQueries.push(`${normalized};`)
      }
      if (type === 'table') {
        userTables.push(name)
      }
    }

    const seedQueries: string[] = []
    for (const table of userTables) {
      const escapedTable = escapeSqlIdentifier(table)
      const info = await client.execute(`PRAGMA table_info(${escapedTable})`)
      const columns = info.rows
        .map((row) => row.name)
        .filter((name): name is string => typeof name === 'string')
      if (columns.length === 0) continue
      const columnList = columns.map(escapeSqlIdentifier).join(', ')
      const quotedValues = columns
        .map((column) => `quote(${escapeSqlIdentifier(column)})`)
        .join(" || ', ' || ")
      const rows = await client.execute(
        `SELECT 'INSERT INTO ${escapedTable.replaceAll("'", "''")} (${columnList.replaceAll("'", "''")}) VALUES (' || ${quotedValues} || ');' AS statement FROM ${escapedTable}`,
      )
      for (const row of rows.rows) {
        if (typeof row.statement === 'string') {
          seedQueries.push(row.statement)
        }
      }
    }

    return [
      {
        name: '0000_consolidated_snapshot.sql',
        queries: [...preSeedQueries, ...seedQueries, ...triggerQueries],
      },
    ]
  } finally {
    client.close()
  }
}

const commonExclude = [
  '**/node_modules/**',
  'e2e/**',
  '.output/**',
  '.nitro/**',
  '.wrangler/**',
  'dist/**',
  'apps/*/dist/**',
]

export default defineConfig({
  test: {
    maxWorkers: process.env.CI ? Math.min(10, os.availableParallelism()) : undefined,
    projects: [
      {
        resolve: { tsconfigPaths: true },
        test: {
          name: 'node',
          environment: 'node',
          include: ['tests/unit/**/*.test.ts'],
          exclude: commonExclude,
        },
      },
      {
        resolve: { tsconfigPaths: true },
        plugins: [
          cloudflareTest({
            miniflare: {
              compatibilityDate: '2026-08-15',
              compatibilityFlags: ['nodejs_compat'],
              d1Databases: ['DB'],
              r2Buckets: ['LINK_IMAGES'],
              analyticsEngineDatasets: { ANALYTICS: { dataset: 'hiko_clicks' } },
              ratelimits: {
                API_KEY_RATE_LIMITER: { namespace_id: '1001', simple: { limit: 120, period: 60 } },
                LINK_IMAGE_UPLOAD_RATE_LIMITER: { namespace_id: '1002', simple: { limit: 20, period: 60 } },
                PASSWORD_POST_RATE_LIMITER: { namespace_id: '1004', simple: { limit: 20, period: 60 } },
                OTP_RATE_LIMITER: { namespace_id: '1005', simple: { limit: 20, period: 60 } },
              },
              bindings: {
                TEST_MIGRATIONS: await buildConsolidatedD1Migrations('./drizzle'),
                APP_URL: 'http://localhost:3000',
                ENVIRONMENT: 'development',
                MAIL_PROVIDER: 'local',
                MAIL_FROM: 'hiko@example.com',
                BETTER_AUTH_SECRET: 'test-only-auth-secret-never-use-in-production',
                VISITOR_HASH_SECRET: 'test-only-visitor-secret',
                ADMIN_EMAILS: '',
                CF_ACCOUNT_ID: '',
                CF_API_TOKEN: '',
                CF_ANALYTICS_TOKEN: '',
                CF_SAAS_ZONE_ID: '',
                CF_CNAME_TARGET: '',
                CF_WORKER_NAME: 'hiko',
                ANALYTICS_DATASET: 'hiko_clicks',
                RESEND_API_KEY: '',
              },
            },
          }),
        ],
        test: {
          name: 'workers',
          include: ['tests/workers/**/*.test.ts'],
          exclude: commonExclude,
          setupFiles: ['tests/workers/setup.ts'],
          testTimeout: 15_000,
        },
      },
    ],
  },
})
