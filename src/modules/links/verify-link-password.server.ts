import { timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { deriveLinkPassword } from './derive-link-password.server'

export const verifyLinkPassword = async (password: string, hash: string) => {
  const match = /^scrypt\$32768\$8\$3\$([a-f0-9]{32})\$([a-f0-9]{64})$/.exec(hash)
  if (!match) return false
  const key = await deriveLinkPassword(password, match[1])
  return timingSafeEqual(key, Buffer.from(match[2], 'hex'))
}
