import { useQuery } from '@tanstack/react-query'
import { sessionQueryOptions } from '@/modules/organizations/session.query'

// The signed-in person; null when signed out.
export function useSessionUser() {
  const session = useQuery(sessionQueryOptions()).data
  return session ? { ...session.user, instanceAdmin: session.instanceAdmin } : null
}
