import { useMutation } from '@tanstack/react-query'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from './auth-client'

// Resolves to when the code was sent, which paces resending.
export function useSendCode() {
  return useMutation({
    mutationFn: async (email: string) => {
      await unwrapAuth(
        authClient.emailOtp.sendVerificationOtp({ email: email.trim(), type: 'sign-in' }),
        'Could not send a code. Try again.',
      )
      return Date.now()
    },
    meta: { silent: true },
  })
}
