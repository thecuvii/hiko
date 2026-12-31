import { authError } from '@/modules/auth/auth-error'

type AuthFailure = { code?: string; message?: string; status: number }

// Authentication client results carry errors as values; this throws a readable one instead.
export async function unwrapAuth<T>(
  request: PromiseLike<{ data: T | null; error: AuthFailure | null }>,
  fallback: string,
): Promise<NonNullable<T>> {
  const { data, error } = await request
  if (error) throw authError(error, fallback)
  if (data === null || data === undefined) throw new Error(fallback)
  return data
}
