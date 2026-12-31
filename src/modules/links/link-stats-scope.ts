// Daily series belong to both an organization and a time zone, including during late SSR streams.
export const linkStatsScope = (organizationId: string, timeZone: string) =>
  JSON.stringify([organizationId, timeZone])
