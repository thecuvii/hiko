// The values a UTM template stores, in display order; each sets the utm_<name> query parameter.
export const utmFields = [
  { name: 'source', label: 'Source' },
  { name: 'medium', label: 'Medium' },
  { name: 'campaign', label: 'Campaign' },
  { name: 'content', label: 'Content' },
  { name: 'term', label: 'Term' },
] as const

export type UtmField = (typeof utmFields)[number]['name']
