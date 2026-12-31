export const ownershipRecordPrefix = '_hiko-verify.'

export const domainAddress = (domain: { hostname: string; basePath: string }) =>
  `${domain.hostname}${domain.basePath}`
