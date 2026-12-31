import { formatDate } from '@/components/ui/format-date'

// An expiry as lists show it, in the viewer's time zone; links without one never expire.
export const expiryLabel = (expiresAt: number | null) =>
  expiresAt === null ? 'never' : formatDate(expiresAt, true)
