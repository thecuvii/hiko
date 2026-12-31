export const domainKeys = {
  all: (organizationId: string) => ['org', organizationId, 'domains'] as const,
}
