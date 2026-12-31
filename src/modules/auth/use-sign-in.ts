import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from './auth-client'
import { resetClientState } from './reset-client-state'
import { safeRedirect } from './safe-redirect'

// Signs in with an emailed code, clears anything cached for a previous identity, then continues.
export function useSignIn() {
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async ({ email, code, redirectTo }: { email: string; code: string; redirectTo: string }) => {
      await unwrapAuth(
        authClient.signIn.emailOtp({ email: email.trim(), otp: code }),
        'Could not sign in. Try again.',
      )
      await resetClientState(client, router)
      // The destination may carry its own query or fragment, so navigate by href.
      await router.navigate({ href: safeRedirect(redirectTo) })
    },
    meta: { silent: true },
  })
}
