import { Effect } from 'effect'
import { AppError } from './app-error'
import { validTimeZone } from './valid-time-zone'

// Fails a request that names a time zone the runtime does not know.
export const requireTimeZone = (timeZone: string) =>
  validTimeZone(timeZone)
    ? Effect.void
    : Effect.fail(new AppError({ code: 'INVALID_REQUEST', message: 'Unknown time zone.', status: 422 }))
