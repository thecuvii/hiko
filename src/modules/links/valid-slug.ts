export const validSlug = (slug: string) =>
  /^[a-z0-9][a-z0-9_-]{0,63}$/.test(slug) && !['api', 'assets', 'login', 'health'].includes(slug)
