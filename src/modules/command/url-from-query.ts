import { validDestination } from '@/modules/links/valid-destination'

// A typed query that reads as a destination, such as "acme.com/pricing"; a bare host gets https://.
export const urlFromQuery = (query: string) => {
  const value = query.trim()
  if (/\s/.test(value)) return null
  const url = /^https?:\/\//i.test(value)
    ? value
    : /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(:\d+)?([/?#]\S*)?$/i.test(value)
      ? `https://${value}`
      : null
  return url && validDestination(url) ? url : null
}
