import { queryOptions } from '@tanstack/react-query'
import { readSession } from './read-session'

export type { Session } from './read-workspace-session.server'

// The signed-in person and their organizations; sync refreshes it when a name or role changes.
export const sessionQueryOptions = () =>
  queryOptions({
    queryKey: ['session'] as const,
    queryFn: ({ signal }) => readSession(signal),
  })
