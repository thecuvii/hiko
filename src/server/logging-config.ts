import type { LoggerConfig } from 'evlog'

// Cloudflare captures console events; no second exporter or request-body/header capture.
export const loggingConfig = {
  env: { service: 'hiko' },
  pretty: false,
  stringify: false,
  sampling: { rates: { error: 100, warn: 100, info: 100 }, keep: [{ status: 500 }, { duration: 1000 }] },
  redact: {
    paths: [
      '**.headers',
      '**.cookie',
      '**.authorization',
      '**.password',
      '**.token',
      '**.secret',
      '**.otp',
      '**.ip',
      '**.ipAddress',
      '**.destination',
      '**.url',
      '**.body',
      '**.query',
      '**.params',
      '**.message',
      '**.stack',
    ],
  },
} satisfies LoggerConfig
