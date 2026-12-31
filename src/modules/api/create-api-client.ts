import { treaty } from '@elysiajs/eden'
import type { Api } from '@/server/api.server'

export type ApiClientOptions = {
  token?: string
  fetch?: typeof globalThis.fetch
}

export function createApiClient(baseUrl: string, options: ApiClientOptions = {}) {
  return treaty<Api>(baseUrl, {
    fetcher: options.fetch,
    // Keep strings as sent: user content and bucket keys can look like dates.
    parseDate: false,
    headers: options.token ? { authorization: `Bearer ${options.token}` } : undefined,
  }).api
}
