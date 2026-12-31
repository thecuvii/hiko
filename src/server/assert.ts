import { Effect } from 'effect'
import { fail } from './fail'

export const assert = (condition: unknown, code: string, message: string, status = 400) =>
  condition ? Effect.void : fail(code, message, status)
