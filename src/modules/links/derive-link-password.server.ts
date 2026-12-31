import { scrypt } from 'node:crypto'
import type { Buffer } from 'node:buffer'

// OWASP's 32 MiB profile. Workers computes it inline; production resource budgets need validation.
export const deriveLinkPassword = (password: string, salt: string): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scrypt(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
