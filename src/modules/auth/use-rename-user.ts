import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { refreshSession } from '@/modules/organizations/refresh-session'
import { authClient } from './auth-client'

export function useRenameUser() {
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async (name: string) => {
      await unwrapAuth(authClient.updateUser({ name: name.trim() }), 'Could not save your name.')
      await refreshSession(client, router)
    },
    meta: { silent: true },
  })
}
