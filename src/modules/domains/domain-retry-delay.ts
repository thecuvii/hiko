import type { Domain } from './domain.repository.server'

const firstRetry = 5 * 60_000
const longestRetry = 24 * 60 * 60_000

// The wait before the next provider cleanup after this one fails. Each failed cleanup doubles it, so lasting
// failures cannot crowd out other deletions.
export const domainRetryDelay = (record: Domain) =>
  record.providerStatus === 'deleting' && record.lastError && record.lastCheckedAt !== null
    ? Math.min(Math.max((record.nextCheckAt - record.lastCheckedAt) * 2, firstRetry), longestRetry)
    : firstRetry
