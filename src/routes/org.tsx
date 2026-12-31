import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQueryOptions, type Session } from '@/modules/organizations/session.query'

// Workspace pages render in the browser, but the session is read with the document: signed-out visitors are sent
// to sign in before any script loads, and the first paint already draws the workspace frame.
export const Route = createFileRoute('/org')({
  beforeLoad: async ({ location, context }): Promise<{ session: NonNullable<Session> }> => {
    const session = await context.queryClient.fetchQuery(sessionQueryOptions())
    if (!session) throw redirect({ to: '/login', search: { redirect: location.href } })
    return { session }
  },
})
