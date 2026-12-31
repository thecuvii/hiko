import { Effect, Schedule } from 'effect'
import type { AppError } from '@/server/app-error'

// Rate limits, outages and network failures get two jittered retries; other answers are final.
// Provider operations recover earlier partial writes, so repeating one never duplicates a resource.
export const retryProvider = <A, R>(effect: Effect.Effect<A, AppError, R>) =>
  Effect.retry(effect, {
    schedule: Schedule.jittered(Schedule.exponential('250 millis')),
    times: 2,
    while: (error) => error.code === 'DOMAIN_PROVIDER_UNAVAILABLE',
  })
