import { createIsomorphicFn } from '@tanstack/react-start'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { Session } from './read-workspace-session.server'

// Server reads stay within this Worker during SSR; the browser calls the session API.
export const readSession: (signal?: AbortSignal) => Promise<Session> = createIsomorphicFn()
  .server(async (signal?: AbortSignal) => {
    const { readSessionServer } = await import('./read-session.server')
    return readSessionServer(signal)
  })
  .client(async (signal?: AbortSignal) => {
    signal?.throwIfAborted()
    const { session } = await unwrap(api.session.get({ fetch: { signal } }))
    signal?.throwIfAborted()
    return session
  })
