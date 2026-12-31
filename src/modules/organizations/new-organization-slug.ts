// Organizations are addressed by id, so slugs only need to stay unique.
export const newOrganizationSlug = () => `org-${crypto.randomUUID()}`
