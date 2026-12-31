import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { defineConfig } from 'nitro/config'

const compatibilityDate = '2026-08-15'

// Instance settings come from DEPLOY_* build variables or the ignored .env.deploy; never commit them here.
const deployFile = new URL('.env.deploy', import.meta.url)
const deploy: NodeJS.Dict<string> = {
  ...(existsSync(deployFile) ? parseEnv(readFileSync(deployFile, 'utf8')) : {}),
  ...process.env,
}
const accountId = deploy.DEPLOY_ACCOUNT_ID
const workerName = deploy.DEPLOY_WORKER_NAME || 'hiko'
const analyticsDataset = deploy.DEPLOY_ANALYTICS_DATASET || 'hiko_clicks'
const imagesBucket = deploy.DEPLOY_LINK_IMAGES_BUCKET

export default defineConfig({
  preset: process.env.NITRO_PRESET || 'cloudflare_module',
  compatibilityDate,
  ...(process.env.HIKO_BUILD_DIR ? { buildDir: process.env.HIKO_BUILD_DIR } : {}),
  ...(process.env.HIKO_OUTPUT_DIR ? { output: { dir: process.env.HIKO_OUTPUT_DIR } } : {}),
  // Host dispatch must run before static assets, including on short domains.
  serveStatic: false,
  plugins: ['./src/server/cron.cf.ts'],
  rolldownConfig: {
    // React's "use client" directives only matter to RSC bundlers; this server bundle has none.
    onwarn(warning, warn) {
      if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
    },
  },
  cloudflare: {
    // Nitro's default ASSETS binding bypasses Host dispatch. Export the settings
    // below for Wrangler instead, preserving HIKO_ASSETS and run_worker_first.
    deployConfig: false,
    exports: './src/server/exports.cf.ts',
    // No routes: deployment must preserve dynamically connected short domains.
    wrangler: {
      name: 'hiko',
      account_id: accountId,
      compatibility_date: compatibilityDate,
      compatibility_flags: ['nodejs_compat', 'global_fetch_strictly_public', 'enable_request_signal'],
      main: '.output/server/index.mjs',
      version_metadata: { binding: 'VERSION_METADATA' },
      assets: {
        binding: 'HIKO_ASSETS',
        directory: '.output/public',
        run_worker_first: true,
      },
      observability: {
        enabled: true,
        redact_query_string: true,
        logs: { enabled: true, head_sampling_rate: 1, invocation_logs: false },
        // Native outbound spans capture private destination URLs and SQL before export.
        traces: { enabled: false },
      },
      d1_databases: [
        {
          binding: 'DB',
          database_name: 'hiko',
          database_id: '00000000-0000-0000-0000-000000000000',
          migrations_dir: 'drizzle',
        },
      ],
      analytics_engine_datasets: [
        {
          binding: 'ANALYTICS',
          dataset: 'hiko_clicks',
        },
      ],
      // One per organization; tells its open tabs that changes are ready to read.
      durable_objects: {
        bindings: [{ name: 'ORGANIZATION_SYNC', class_name: 'OrganizationSync' }],
      },
      migrations: [{ tag: 'organization-sync', new_sqlite_classes: ['OrganizationSync'] }],
      r2_buckets: [{ binding: 'LINK_IMAGES', bucket_name: 'hiko-link-images-local' }],
      kv_namespaces: [{ binding: 'LINK_RESOLUTION_CACHE', id: '00000000000000000000000000000001' }],
      ratelimits: [
        { name: 'API_KEY_RATE_LIMITER', namespace_id: '1001', simple: { limit: 120, period: 60 } },
        { name: 'LINK_IMAGE_UPLOAD_RATE_LIMITER', namespace_id: '1002', simple: { limit: 20, period: 60 } },
        { name: 'ASSISTANT_RATE_LIMITER', namespace_id: '1003', simple: { limit: 20, period: 60 } },
        { name: 'PASSWORD_POST_RATE_LIMITER', namespace_id: '1004', simple: { limit: 20, period: 60 } },
        { name: 'OTP_RATE_LIMITER', namespace_id: '1005', simple: { limit: 20, period: 60 } },
      ],
      // Workers AI runs remotely, also during local development.
      ai: { binding: 'AI', remote: true },
      send_email: [
        {
          name: 'EMAIL',
          allowed_sender_addresses: ['hiko@example.com'],
        },
      ],
      triggers: {
        crons: ['*/5 * * * *'],
      },
      vars: {
        APP_URL: 'http://localhost:3000',
        ENVIRONMENT: 'development',
        LOCAL_DEMO_ORGANIZATION_ID: 'demo-northstar',
        MAIL_PROVIDER: 'local',
        MAIL_FROM: 'hiko@example.com',
        ADMIN_EMAILS: '',
        CF_ACCOUNT_ID: '',
        CF_SAAS_ZONE_ID: '',
        CF_CNAME_TARGET: '',
        CF_WORKER_NAME: 'hiko',
        ANALYTICS_DATASET: 'hiko_clicks',
        LINK_METADATA_LOCAL_HOSTS: '',
        LINK_IMAGE_S3_ENDPOINT: '',
      },
      env: {
        production: {
          name: workerName,
          workers_dev: false,
          limits: { cpu_ms: 10_000 },
          version_metadata: { binding: 'VERSION_METADATA' },
          d1_databases: [
            {
              binding: 'DB',
              database_name: deploy.DEPLOY_D1_NAME || 'hiko-production',
              database_id: deploy.DEPLOY_D1_ID,
              migrations_dir: 'drizzle',
            },
          ],
          analytics_engine_datasets: [
            {
              binding: 'ANALYTICS',
              dataset: analyticsDataset,
            },
          ],
          durable_objects: {
            bindings: [{ name: 'ORGANIZATION_SYNC', class_name: 'OrganizationSync' }],
          },
          r2_buckets: imagesBucket ? [{ binding: 'LINK_IMAGES', bucket_name: imagesBucket }] : [],
          kv_namespaces: deploy.DEPLOY_KV_ID
            ? [{ binding: 'LINK_RESOLUTION_CACHE', id: deploy.DEPLOY_KV_ID }]
            : [],
          ratelimits: [
            { name: 'API_KEY_RATE_LIMITER', namespace_id: '2001', simple: { limit: 120, period: 60 } },
            {
              name: 'LINK_IMAGE_UPLOAD_RATE_LIMITER',
              namespace_id: '2002',
              simple: { limit: 20, period: 60 },
            },
            { name: 'ASSISTANT_RATE_LIMITER', namespace_id: '2003', simple: { limit: 20, period: 60 } },
            { name: 'PASSWORD_POST_RATE_LIMITER', namespace_id: '2004', simple: { limit: 20, period: 60 } },
            { name: 'OTP_RATE_LIMITER', namespace_id: '2005', simple: { limit: 20, period: 60 } },
          ],
          ai: { binding: 'AI' },
          send_email: [
            {
              name: 'EMAIL',
              allowed_sender_addresses: deploy.DEPLOY_MAIL_FROM ? [deploy.DEPLOY_MAIL_FROM] : [],
            },
          ],
          vars: {
            APP_URL: deploy.DEPLOY_APP_URL || '',
            ENVIRONMENT: 'production',
            MAIL_PROVIDER: deploy.DEPLOY_MAIL_PROVIDER || 'cloudflare',
            MAIL_FROM: deploy.DEPLOY_MAIL_FROM || '',
            ADMIN_EMAILS: deploy.DEPLOY_ADMIN_EMAILS || '',
            CF_ACCOUNT_ID: accountId || '',
            CF_SAAS_ZONE_ID: deploy.DEPLOY_SAAS_ZONE_ID || '',
            CF_CNAME_TARGET: deploy.DEPLOY_CNAME_TARGET || '',
            CF_WORKER_NAME: workerName,
            ANALYTICS_DATASET: analyticsDataset,
            LINK_IMAGE_S3_ENDPOINT:
              accountId && imagesBucket
                ? `https://${accountId}.r2.cloudflarestorage.com/${imagesBucket}`
                : '',
          },
        },
      },
      no_bundle: true,
      rules: [
        {
          type: 'ESModule',
          globs: ['**/*.mjs', '**/*.js'],
        },
      ],
    },
  },
})
