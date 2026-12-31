import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from './auth-client'
import { resetClientState } from './reset-client-state'

export function useSignOut() {
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async () => {
      await unwrapAuth(authClient.signOut(), 'Could not sign out.')
      await resetClientState(client, router)
      await router.navigate({ to: '/' })
    },
    meta: { silent: true },
  })
}
