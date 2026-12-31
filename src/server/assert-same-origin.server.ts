import { AppError } from './app-error'

// Cookie-authenticated mutations must come from the management origin.
export const assertSameOrigin = (request: Request, env: Cloudflare.Env) => {
  if (!request.headers.has('authorization') && request.headers.get('origin') !== new URL(env.APP_URL).origin)
    throw new AppError({ code: 'INVALID_ORIGIN', message: 'Invalid request origin.', status: 403 })
}
