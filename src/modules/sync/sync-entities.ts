// What a change marks for an organization's clients. Links change one record at a time; every other entity
// is small enough to read whole, so it changes as a set under an empty id.
export const syncEntities = [
  'links',
  'domains',
  'utmTemplates',
  'apiKeys',
  'roster',
  'audit',
  'analyticsShares',
  'organization',
] as const
export type SyncEntity = (typeof syncEntities)[number]
