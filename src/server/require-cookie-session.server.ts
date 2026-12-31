import { AppError } from './app-error'
import { cookieSession } from './cookie-session.server'

export const requireCookieSession = async (request: Request, env: Cloudflare.Env) => {
  const value = await cookieSession(request, env)
  if (!value) throw new AppError({ code: 'UNAUTHORIZED', message: 'Sign in to continue.', status: 401 })
  return value
}
