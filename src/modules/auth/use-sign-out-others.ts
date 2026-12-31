import { useMutation } from '@tanstack/react-query'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from './auth-client'

// Ends every session except this one.
export function useSignOutOthers() {
  return useMutation({
    mutationFn: () => unwrapAuth(authClient.revokeOtherSessions(), 'Could not sign out other devices.'),
    meta: { silent: true },
  })
}
