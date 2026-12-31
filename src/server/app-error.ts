import { Data } from 'effect'

export class AppError extends Data.TaggedError('AppError')<{
  code: string
  message: string
  status: number
  cause?: unknown
}> {}
