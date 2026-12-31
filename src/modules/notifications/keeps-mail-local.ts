// Mail stays in the local database instead of being delivered, only for development on localhost.
export const keepsMailLocal = (env: Cloudflare.Env) =>
  env.MAIL_PROVIDER === 'local' &&
  env.ENVIRONMENT === 'development' &&
  new URL(env.APP_URL).hostname === 'localhost'
