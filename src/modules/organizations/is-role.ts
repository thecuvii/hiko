import { roles } from './permissions'
import type { Role } from './permissions'

export const isRole = (value: string): value is Role => roles.some((role) => role === value)
