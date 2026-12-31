import { Effect } from 'effect'
import { AppError } from './app-error'

export const fail = (code: string, message: string, status = 400) =>
  Effect.fail(new AppError({ code, message, status }))
