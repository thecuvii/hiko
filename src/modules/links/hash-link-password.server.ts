import { randomBytes } from 'node:crypto'
import { deriveLinkPassword } from './derive-link-password.server'

export const hashLinkPassword = async (password: string) => {
  const salt = randomBytes(16).toString('hex')
  const key = await deriveLinkPassword(password, salt)
  return `scrypt$32768$8$3$${salt}$${key.toString('hex')}`
}
