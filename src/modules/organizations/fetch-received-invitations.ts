import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'

export const fetchReceivedInvitations = (signal?: AbortSignal) =>
  unwrapAuth(
    authClient.organization.listUserInvitations({ fetchOptions: { signal } }),
    'Could not load your invitations.',
  )
