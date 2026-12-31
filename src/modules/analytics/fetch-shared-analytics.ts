import { api } from '@/modules/api/api'
import type { SharedAnalytics } from './shared-analytics'

export async function fetchSharedAnalytics(token: string, signal: AbortSignal): Promise<SharedAnalytics> {
  const response = await api['shared-analytics'].post(
    { token },
    { fetch: { credentials: 'omit', cache: 'no-store', signal } },
  )
  const result = response.data ?? response.error?.value
  if (!result || typeof result !== 'object' || !('status' in result))
    throw new Error('The report could not be loaded.')
  return result
}
