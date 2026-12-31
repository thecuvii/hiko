import os from 'node:os'
import { defineConfig } from '@playwright/test'

const channel = process.env.HIKO_E2E_CHANNEL || undefined

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI
    ? Math.min(6, os.availableParallelism())
    : Math.min(4, Math.max(2, Math.floor(os.cpus().length / 2))),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  globalSetup: './e2e/global-setup.ts',
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 2,
        timezoneId: 'UTC',
        locale: 'en-US',
        launchOptions: {
          args: ['--host-resolver-rules=MAP localhost 127.0.0.1'],
        },
        ...(channel ? { channel } : {}),
      },
    },
  ],
})
