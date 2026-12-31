import { Schema } from 'effect'
import { ApiError } from '@/modules/api/api-error'
import { DevtoolsSessionSchema } from './devtools-api.schema'
import { DevtoolsStatusSchema } from './devtools.schema'
import type { DevtoolsAction, DevtoolsSession, DevtoolsStatus } from './devtools.types'

// A hidden development endpoint is expected on deployments and non-local hosts.
export function requestDevtools(action: DevtoolsAction, signal?: AbortSignal): Promise<DevtoolsSession>
export function requestDevtools(action?: undefined, signal?: AbortSignal): Promise<DevtoolsStatus | null>
export async function requestDevtools(
  action?: DevtoolsAction,
  signal?: AbortSignal,
): Promise<DevtoolsStatus | DevtoolsSession | null> {
  const response = await fetch(`/api/devtools${action ? `/${action.type}` : ''}`, {
    method: action ? 'POST' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
    ...(action
      ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.type === 'login' ? { userId: action.userId } : {}),
        }
      : {}),
  })
  if (!action && response.status === 404) return null
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)
    const error =
      body && typeof body === 'object' && 'error' in body && body.error && typeof body.error === 'object'
        ? body.error
        : null
    const code = error && 'code' in error && typeof error.code === 'string' ? error.code : 'DEVTOOLS_FAILED'
    const message =
      error && 'message' in error && typeof error.message === 'string'
        ? error.message
        : 'Could not complete the demo action. Try again.'
    throw new ApiError(code, message)
  }
  const body: unknown = await response.json().catch(() => null)
  try {
    return action
      ? Schema.decodeUnknownSync(DevtoolsSessionSchema)(body)
      : Schema.decodeUnknownSync(DevtoolsStatusSchema)(body)
  } catch {
    throw new ApiError('DEVTOOLS_FAILED', 'Could not read the demo response. Try again.')
  }
}
