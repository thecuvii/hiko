import { createFileRoute } from '@tanstack/react-router'
import { AccountSettings } from '@/modules/auth/account-settings'
import { receivedInvitationsQueryOptions } from '@/modules/organizations/received-invitations.query'

export const Route = createFileRoute('/org/$orgId/settings/account')({
  ssr: false,
  // Invitations are optional and sit above the profile. Establish whether they exist before revealing it.
  loader: ({ context }) =>
    context.queryClient.prefetchQuery(receivedInvitationsQueryOptions(context.session.user.id)),
  component: AccountSettings,
})
