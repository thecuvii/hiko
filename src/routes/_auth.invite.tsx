import { createFileRoute, useLocation } from '@tanstack/react-router'
import { JoinOrganization } from '@/modules/organizations/join-organization'
import { sessionQueryOptions } from '@/modules/organizations/session.query'

export const Route = createFileRoute('/_auth/invite')({
  validateSearch: (search: Record<string, unknown>) => ({
    invitation: typeof search.invitation === 'string' ? search.invitation : undefined,
  }),
  // Loader/session stay isomorphic; the page reads the invite token from the hash.
  ssr: false,
  loader: ({ context }) => context.queryClient.ensureQueryData(sessionQueryOptions()),
  component: Page,
})

function Page() {
  const { invitation } = Route.useSearch()
  // Invite-link tokens stay in the fragment so they never reach server request logs.
  const token = useLocation({ select: (location) => new URLSearchParams(location.hash).get('token') })
  return <JoinOrganization invite={token ? { token } : invitation ? { invitation } : null} />
}
