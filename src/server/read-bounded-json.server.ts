import { AppError } from './app-error'
import { readBounded } from './read-bounded.server'

// Imports carry larger documents; every other API body stays small.
export const readBoundedJson = async (request: Request) => {
  const limit = new URL(request.url).pathname.endsWith('/links/import') ? 1_100_000 : 65_536
  if (!request.body)
    throw new AppError({ code: 'INVALID_REQUEST', message: 'The request is invalid.', status: 400 })
  const bytes = await readBounded(request.body, limit)
  if (!bytes)
    throw new AppError({ code: 'BODY_TOO_LARGE', message: 'The request is too large.', status: 413 })
  try {
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    throw new AppError({ code: 'INVALID_REQUEST', message: 'The request is invalid.', status: 400 })
  }
}
