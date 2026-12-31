// The route outcome a node or change key stands for: expiry serves the expired page, the default
// destination the default branch, and title, tags, note or the short link none.
export const nodeOutcome = (key: string) => {
  if (key.startsWith('geo:') || ['preview', 'password', 'ios', 'android'].includes(key)) return key
  if (key === 'expiry') return 'expired'
  if (key === 'destination') return 'default'
  return null
}
