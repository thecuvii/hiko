import { ApiError } from './api-error'

type EdenResult = { data: unknown; error: unknown }
type ErrorPayload = { error: { code: string; message: string } }
type Success<R extends PromiseLike<EdenResult>> = Exclude<
  Extract<Awaited<R>, { error: null }>['data'],
  ErrorPayload
>

const failure = (error: unknown) => {
  const value = error && typeof error === 'object' && 'value' in error ? error.value : error
  const detail = value && typeof value === 'object' && 'error' in value ? value.error : null
  if (!detail || typeof detail !== 'object' || !('message' in detail) || typeof detail.message !== 'string')
    return new ApiError('REQUEST_FAILED', 'The request failed.')
  return new ApiError(
    'code' in detail && typeof detail.code === 'string' ? detail.code : 'REQUEST_FAILED',
    detail.message,
  )
}

const isErrorPayload = (value: unknown): value is ErrorPayload =>
  !!value &&
  typeof value === 'object' &&
  'error' in value &&
  !!value.error &&
  typeof value.error === 'object' &&
  'message' in value.error &&
  typeof value.error.message === 'string'

export async function unwrap<R extends PromiseLike<EdenResult>>(request: R): Promise<Success<R>> {
  const result = await request
  if (result.error) throw failure(result.error)
  if (isErrorPayload(result.data)) throw failure(result.data)
  return result.data as Success<R>
}
