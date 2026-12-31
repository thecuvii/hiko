import type { QueryClient } from '@tanstack/react-query'
import type { RegisteredRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { acceptInviteLink } from './accept-invite-link'
import { enterOrganization } from './enter-organization'
import type { Invite } from './fetch-invite-preview'

// Accepts an invite link token or an email invitation, then switches into the organization.
export async function acceptInvite(client: QueryClient, router: RegisteredRouter, invite: Invite) {
  const organizationId =
    'token' in invite
      ? (await acceptInviteLink(invite.token)).organizationId
      : (
          await unwrapAuth(
            authClient.organization.acceptInvitation({ invitationId: invite.invitation }),
            'This invitation is invalid.',
          )
        ).invitation.organizationId
  await enterOrganization(client, router, organizationId)
}
