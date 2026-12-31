import type { AppError } from './app-error'

// Matches a failed database write by the constraint message its cause carries.
export const violates =
  (...markers: string[]) =>
  (error: AppError) =>
    markers.some((marker) => String(error.cause).includes(marker))
