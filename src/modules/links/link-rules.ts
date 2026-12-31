import type { LinkRecord } from './link.schema'

// Configured rules in evaluation order. Password-protected links keep preview settings inactive.
// Each country counts as one rule.
export const linkRules = (
  link: Pick<LinkRecord, 'preview' | 'passwordProtected' | 'expiresAt' | 'ios' | 'android' | 'geo'>,
) => [
  ...(link.expiresAt !== null ? ['expiry'] : []),
  ...(link.passwordProtected ? ['password'] : []),
  ...(link.preview !== null ? ['social preview'] : []),
  ...(link.ios ? ['iOS'] : []),
  ...(link.android ? ['Android'] : []),
  ...Object.keys(link.geo).map((country) => `country ${country}`),
]
