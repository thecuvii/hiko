import { AppError } from './app-error'
import { runEffect } from './run-effect.server'
import { readSession } from '@/modules/auth/session.server'

// Session-only routes never accept API keys.
export const cookieSession = async (request: Request, env: Cloudflare.Env) => {
  if (request.headers.has('authorization'))
    throw new AppError({ code: 'UNAUTHORIZED', message: 'Session authentication is required.', status: 401 })
  return runEffect(readSession(request, env))
}
