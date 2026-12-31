export const isInstanceAdmin = (env: Cloudflare.Env, email: string) =>
  (env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .includes(email.toLowerCase())
