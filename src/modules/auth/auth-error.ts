const messages: Record<string, string> = {
  INVALID_OTP: 'That code is not right. Check the latest email and try again.',
  OTP_EXPIRED: 'That code has expired. Send a new one.',
  TOO_MANY_ATTEMPTS: 'Too many wrong codes. Send a new one.',
  INVALID_EMAIL: 'Enter a valid email address.',
}

// Turns an authentication failure into a sentence a person can act on.
export function authError(error: { code?: string; message?: string; status: number }, fallback: string) {
  if (error.status === 429) return new Error('Too many attempts. Wait a minute and try again.')
  return new Error((error.code && messages[error.code]) || error.message || fallback)
}
