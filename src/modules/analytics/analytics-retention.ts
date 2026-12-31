import { milliseconds } from 'date-fns'

// Reports use a rolling 90-day window within Analytics Engine's three-month retention.
export const analyticsRetention = milliseconds({ days: 90 })
